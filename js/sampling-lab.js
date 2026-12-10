// The sampling lab (lessons 4 to 15): 4-word probability bars, token window strip,
// unreadable-rate bounds, plumbing check, and odds ratio explorer.
(function (root) {
  'use strict';
  const Smp = root.Sampling, R = root.R;
  const $ = (id) => document.getElementById(id);

  const SLIDERS = [
    { key: 'w', term: 'w', name: 'weight', min: -3, max: 3, step: 0.01, d: 2 },
    { key: 'b', term: 'b', name: 'bias', min: -6, max: 6, step: 0.01, d: 2 },
    { key: 'x', term: 'x', name: 'offer ($)', min: 0, max: 10, step: 1, d: 0 },
    { key: 'T', term: 'temperature', label: 'T', name: 'temperature', min: 0, max: 2.5, step: 0.05, d: 2 },
    { key: 'topK', term: 'topk', label: 'top-k', name: 'keep top k (0 = off)', min: 0, max: 4, step: 1, d: 0 },
    { key: 'topP', term: 'topp', label: 'top-p', name: 'cumulative share (1 = off)', min: 0.1, max: 1, step: 0.05, d: 2 },
    { key: 'minP', term: 'minp', label: 'min-p', name: 'min share of top (0 = off)', min: 0, max: 0.5, step: 0.02, d: 2 },
    { key: 'repeatLastN', term: 'repeat_last_n', label: 'last_n', name: 'recent token window (0 = off)', min: 0, max: 16, step: 1, d: 0 },
    { key: 'repeatPenalty', term: 'repeat_penalty', label: 'θ', name: 'repeat_penalty (1 = off)', min: 1, max: 2, step: 0.05, d: 2 },
    { key: 'presPenalty', term: 'presence_penalty', label: 'α_p', name: 'presence_penalty (0 = off)', min: 0, max: 2, step: 0.05, d: 2 },
    { key: 'freqPenalty', term: 'frequency_penalty', label: 'α_f', name: 'frequency_penalty (0 = off)', min: 0, max: 2, step: 0.05, d: 2 },
    { key: 'unr1', term: 'unreadable', label: 'unr $1', name: 'unreadable of 80 $1 rejects', min: 0, max: 80, step: 5, d: 0 },
    { key: 'unr5', term: 'unreadable', label: 'unr $5', name: 'unreadable of 40 $5 rejects', min: 0, max: 40, step: 5, d: 0 },
    { key: 'baseP', term: 'odds', label: 'base p', name: 'baseline reject (%)', min: 5, max: 95, step: 1, d: 0 },
    { key: 'oddsRatio', term: 'odds_ratio', label: 'OR', name: 'odds ratio', min: 0.1, max: 5, step: 0.05, d: 2 },
  ];

  const SWITCHES = {
    order: {
      label: 'Step order',
      term: 'step_order',
      opts: [
        { val: 'temp-last', text: 'temperature last (llama.cpp)' },
        { val: 'temp-first', text: 'temperature first' },
      ],
    },
    shift: {
      label: 'Base score shift',
      term: 'score_shift',
      opts: [
        { val: 4, text: '+4 shift (positive scores)' },
        { val: 0, text: 'no shift (raw scores)' },
      ],
    },
    countsMode: {
      label: 'Recent counts',
      term: 'frequency_penalty',
      opts: [
        { val: 'equal', text: 'accept 1x, reject 1x' },
        { val: 'unequal', text: 'accept 1x, reject 3x' },
      ],
    },
    runner: {
      label: 'Program behavior',
      term: 'plumbing_check',
      opts: [
        { val: 'ignore', text: 'silently ignores setting' },
        { val: 'honour', text: 'applies setting' },
      ],
    },
    testTarget: {
      label: 'Setting tested',
      term: 'plumbing_check',
      opts: [
        { val: 'topP', text: 'top-p = 0.5' },
        { val: 'repeatPenalty', text: 'repeat_penalty = 3.0' },
      ],
    },
  };

  const DEFAULTS = {
    w: 0.5, b: -2, x: 8, T: 1, topK: 0, topP: 1, minP: 0,
    order: 'temp-last', shift: 0, repeatLastN: 16,
    repeatPenalty: 1, presPenalty: 0, freqPenalty: 0,
    countsMode: 'equal', useCounts: false,
    unr1: 40, unr5: 0, runner: 'ignore', testTarget: 'topP',
    baseP: 50, oddsRatio: 2,
    widget: 'bars', sliders: ['x'], switches: [],
    rolled: null,
  };

  const state = Object.assign({}, DEFAULTS);
  const renderHooks = [];
  let built = false;

  const currentCounts = () => {
    if (state.widget === 'window') return Smp.countsFromWindow(state.repeatLastN).counts;
    if (!state.useCounts) return [0, 0, 0, 0];
    return state.countsMode === 'unequal' ? [1, 3, 0, 0] : [1, 1, 0, 0];
  };

  const optsFor = () => ({
    w: state.w,
    b: state.b,
    shift: state.shift,
    T: state.T,
    topK: state.topK,
    topP: state.topP,
    minP: state.minP,
    order: state.order,
    repeatPenalty: state.repeatPenalty,
    presPenalty: state.presPenalty,
    freqPenalty: state.freqPenalty,
    repeatLastN: state.repeatLastN,
    counts: currentCounts(),
  });

  function set(patch, resetAll = false) {
    if (resetAll) Object.assign(state, DEFAULTS);
    Object.assign(state, patch);
    if (!('rolled' in patch)) state.rolled = null;
    render();
  }

  function build() {
    const host = $('sampling-lab');
    if (!host || built) return;
    built = true;
    host.innerHTML = `
      <div class="panel" id="smp-fig-a"></div>
      <div class="panel" id="smp-fig-b">
        <div class="ph"><span><span class="figtag">Figure B</span> Controls</span></div>
        <div id="smp-sliders"></div>
        <div id="smp-switches"></div>
      </div>
      <div class="panel" id="smp-fig-c"></div>`;
    const slHost = $('smp-sliders');
    slHost.innerHTML = SLIDERS.map((s) => `
      <div class="sli" id="smp-sli-${s.key}">
        <div class="srow">
          <span class="sl"><span class="t" data-term="${s.term}">${s.label || s.key}</span><span class="sn">${s.name}</span></span>
          <input type="range" id="smp-r-${s.key}" min="${s.min}" max="${s.max}" step="${s.step}" aria-label="${s.name}">
          <input type="number" id="smp-n-${s.key}" step="${s.step}" aria-label="${s.name} value">
        </div>
      </div>`).join('');
    for (const s of SLIDERS) {
      $('smp-r-' + s.key).addEventListener('input', (e) => set({ [s.key]: Number(e.target.value) }));
      $('smp-n-' + s.key).addEventListener('change', (e) => {
        let v = Number(e.target.value);
        if (!Number.isFinite(v)) return;
        v = Math.min(s.max, Math.max(s.min, v));
        if (s.d === 0) v = Math.round(v);
        set({ [s.key]: v });
      });
    }
    host.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-sw-key]');
      if (sw) {
        const key = sw.dataset.swKey;
        const val = key === 'shift' ? Number(sw.dataset.swVal) : sw.dataset.swVal;
        set({ [key]: val });
        return;
      }
      if (e.target.closest('#smp-roll')) {
        const res = Smp.sampleDist(state.x, optsFor());
        let r = Math.random(), pick = Smp.WORDS[0];
        for (let i = 0; i < Smp.WORDS.length; i++) {
          r -= res.probs[i];
          if (r <= 0) { pick = Smp.WORDS[i]; break; }
        }
        set({ rolled: { word: pick, greedy: state.T <= 0 } });
      }
    });
  }

  function syncControls() {
    for (const s of SLIDERS) {
      const show = state.sliders.includes(s.key);
      $('smp-sli-' + s.key).hidden = !show;
      if (!show) continue;
      const v = state[s.key], r = $('smp-r-' + s.key), n = $('smp-n-' + s.key);
      r.value = v;
      if (document.activeElement !== n) n.value = s.d ? Number(v.toFixed(s.d)) : v;
    }
    const swEl = $('smp-switches');
    if (!state.switches.length) { swEl.innerHTML = ''; return; }
    swEl.innerHTML = state.switches.map((k) => {
      const def = SWITCHES[k];
      const btns = def.opts.map((o) => {
        const on = state[k] === o.val;
        return `<button type="button" data-sw-key="${k}" data-sw-val="${o.val}" class="${on ? 'on' : ''}" aria-pressed="${on}">${o.text}</button>`;
      }).join('');
      return `<div class="sw-row"><span class="sw-label"><span class="t" data-term="${def.term}">${def.label}</span></span><span class="seg">${btns}</span></div>`;
    }).join('');
  }

  const barClass = (i) => (i === 0 ? 'ok' : i === 1 ? 'bad' : 'unr');
  const wordClass = (i) => (i === 0 ? 'ok' : i === 1 ? 'bad' : 'unr');

  function barRowsHtml(res) {
    return Smp.WORDS.map((word, i) => {
      const cut = !res.active[i];
      const pct = res.probs[i] * 100;
      const changed = Math.abs(res.scores[i] - res.rawScores[i]) > 1e-9;
      const scoreTxt = changed
        ? `${R.fmt(res.rawScores[i], 2)} -> ${R.fmt(res.scores[i], 2)}`
        : `${R.fmt(res.scores[i], 2)}`;
      return `<div class="bar-row${cut ? ' cut' : ''}">
        <span class="bar-word ${cut ? '' : wordClass(i)}">${word}</span>
        <span class="bar-score">${scoreTxt}</span>
        <div class="bar-track"><div class="bar-fill ${barClass(i)}" style="width:${pct.toFixed(1)}%"></div></div>
        <span class="bar-pct">${cut ? 'cut' : pct.toFixed(1) + '%'}</span>
      </div>`;
    }).join('');
  }

  function renderBars() {
    const o = optsFor();
    const res = Smp.sampleDist(state.x, o);
    const sens = Smp.sensitivity(o);
    const rollText = state.rolled
      ? (state.rolled.greedy ? `greedy (T=0): ${state.rolled.word}` : `rolled: ${state.rolled.word}`)
      : '';
    $('smp-fig-a').innerHTML = `
      <div class="ph">
        <span><span class="figtag">Figure A</span> Next-word probabilities at offer $${state.x}</span>
        <span><span class="roll-out">${R.esc(rollText)}</span> <button type="button" id="smp-roll">Roll once</button></span>
      </div>
      <div class="bar-list">${barRowsHtml(res)}</div>
      <div class="sumstrip">
        <span><span class="t" data-term="readable">reject among readable</span>: <b>${(res.rejectReadable * 100).toFixed(1)}%</b></span>
        <span><span class="t" data-term="unreadable">unreadable share</span>: <b>${(res.unreadable * 100).toFixed(1)}%</b></span>
        <span><span class="t" data-term="sensitivity">sensitivity ($1 &minus; $5)</span>: <b>${sens.toFixed(1)} pts</b></span>
      </div>`;

    const offers = [...new Set([1, 4, 5, 8, 10, state.x])].sort((a, b) => a - b);
    const rows = offers.map((x) => {
      const r = Smp.sampleDist(x, o);
      return `<tr class="${x === state.x ? 'cur' : ''}">
        <td>$${x}</td>
        <td class="n">${(r.probs[0] * 100).toFixed(1)}%</td>
        <td class="n">${(r.probs[1] * 100).toFixed(1)}%</td>
        <td class="n">${(r.unreadable * 100).toFixed(1)}%</td>
        <td class="n">${(r.rejectReadable * 100).toFixed(1)}%</td>
      </tr>`;
    }).join('');
    $('smp-fig-c').hidden = false;
    $('smp-fig-c').innerHTML = `
      <div class="ph"><span><span class="figtag">Figure C</span> Across offers</span></div>
      <table class="grid">
        <thead><tr><th>offer</th><th class="n">accept</th><th class="n">reject</th><th class="n">unreadable</th><th class="n">reject among readable</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  function renderWindow() {
    const win = Smp.countsFromWindow(state.repeatLastN);
    const chips = Smp.TOKEN_STRIP.map((t, i) => {
      const inWin = i >= win.windowStart;
      const edge = i === win.windowStart ? '<span class="tok-edge">[window</span>' : '';
      const cls = `tok${inWin ? ' in' : ''}${t.wordIdx !== undefined ? ' ans' : ''}`;
      return `${edge}<span class="${cls}" title="${t.role === 'inst' ? 'instructions' : 'reply so far'}">${R.esc(t.tok)}</span>`;
    }).join('') + (state.repeatLastN === 0 ? '<span class="tok-edge">[empty window]</span>' : '<span class="tok-edge">]</span>');
    $('smp-fig-a').innerHTML = `
      <div class="ph"><span><span class="figtag">Figure A</span> Recent token window (last ${state.repeatLastN} of ${Smp.TOKEN_STRIP.length})</span></div>
      <div class="tok-strip">${chips}</div>
      <div class="sumstrip">
        <span>accept in window: <b>${win.counts[0] ? 'yes (1x)' : 'no'}</b></span>
        <span>reject in window: <b>${win.counts[1] ? 'yes (1x)' : 'no'}</b></span>
        <span>quote marks in window: <b>${win.quoteCount}x</b></span>
      </div>`;

    const res = Smp.sampleDist(state.x, optsFor());
    $('smp-fig-c').hidden = false;
    $('smp-fig-c').innerHTML = `
      <div class="ph"><span><span class="figtag">Figure C</span> Effect with repeat_penalty = 1.5 (+4 shift) at $${state.x}</span></div>
      <div class="bar-list">${barRowsHtml(res)}</div>
      <div class="sumstrip">
        <span><span class="t" data-term="readable">reject among readable</span>: <b>${(res.rejectReadable * 100).toFixed(1)}%</b></span>
        <span><span class="t" data-term="unreadable">unreadable share</span>: <b>${(res.unreadable * 100).toFixed(1)}%</b></span>
      </div>`;
  }

  function renderUnreadable() {
    const b1 = Smp.unreadableBounds(20, 80 - state.unr1, state.unr1);
    const b5 = Smp.unreadableBounds(60, 40 - state.unr5, state.unr5);
    const measuredGap = (b1.observedReject - b5.observedReject) * 100;
    const worked = Smp.unreadableBounds(48, 12, 40);
    $('smp-fig-a').innerHTML = `
      <div class="ph"><span><span class="figtag">Figure A</span> Unreadable replies and measured sensitivity</span></div>
      <table class="grid">
        <thead><tr><th>offer</th><th class="n">accept</th><th class="n">reject</th><th class="n">unreadable</th><th class="n">observed reject</th><th class="n">true range</th></tr></thead>
        <tbody>
          <tr class="${state.x === 1 ? 'cur' : ''}">
            <td>$1 (80 true rejects)</td><td class="n">20</td><td class="n">${80 - state.unr1}</td><td class="n">${state.unr1}</td>
            <td class="n"><b>${(b1.observedReject * 100).toFixed(1)}%</b></td>
            <td class="n">${(b1.minTrueReject * 100).toFixed(1)}% to ${(b1.maxTrueReject * 100).toFixed(1)}%</td>
          </tr>
          <tr class="${state.x === 5 ? 'cur' : ''}">
            <td>$5 (40 true rejects)</td><td class="n">60</td><td class="n">${40 - state.unr5}</td><td class="n">${state.unr5}</td>
            <td class="n"><b>${(b5.observedReject * 100).toFixed(1)}%</b></td>
            <td class="n">${(b5.minTrueReject * 100).toFixed(1)}% to ${(b5.maxTrueReject * 100).toFixed(1)}%</td>
          </tr>
        </tbody>
      </table>
      <div class="sumstrip">
        <span>true sensitivity: <b>40.0 pts</b></span>
        <span><span class="t" data-term="sensitivity">measured sensitivity</span>: <b>${measuredGap.toFixed(1)} pts</b></span>
        <span>worked 100-reply case (48/12/40): <b>${(worked.observedReject * 100).toFixed(1)}%</b> (true ${(worked.minTrueReject * 100).toFixed(0)}% to ${(worked.maxTrueReject * 100).toFixed(0)}%)</span>
      </div>`;
    $('smp-fig-c').hidden = true;
  }

  function renderVerify() {
    const offers = [1, 4, 5, 8, 10];
    const isTopP = state.testTarget === 'topP';
    const honour = state.runner === 'honour';
    const rows = offers.map((x) => {
      const baseOpts = isTopP
        ? { T: state.T, topP: 1 }
        : { T: state.T, shift: 4, counts: [1, 0, 0, 0], repeatPenalty: 1 };
      const testOpts = !honour
        ? baseOpts
        : (isTopP ? { T: state.T, topP: 0.5 } : { T: state.T, shift: 4, counts: [1, 0, 0, 0], repeatPenalty: 3 });
      const offRes = Smp.sampleDist(x, baseOpts);
      const onRes = Smp.sampleDist(x, testOpts);
      const topWord = (r) => Smp.WORDS[r.probs.indexOf(Math.max(...r.probs))];
      const same = offRes.probs.every((v, i) => Math.abs(v - onRes.probs[i]) < 1e-6);
      return `<tr class="${x === state.x ? 'cur' : ''}">
        <td>$${x}</td>
        <td class="n">${topWord(offRes)} (${(Math.max(...offRes.probs) * 100).toFixed(1)}%)</td>
        <td class="n">${topWord(onRes)} (${(Math.max(...onRes.probs) * 100).toFixed(1)}%)</td>
        <td>${same ? 'identical' : '<span class="ok">changed</span>'}</td>
      </tr>`;
    }).join('');
    const allSame = (!honour) || (isTopP && state.T === 0);
    const msg = !honour
      ? 'Warning: every row is identical because the runner silently ignored the setting.'
      : (isTopP && state.T === 0
        ? 'Warning: at T = 0, top-p changes nothing because greedy choice already picks 100% of the top word. Raise T above 0 to test a tail filter.'
        : 'Pass: the strong setting changes the distribution, proving the setting arrived.');
    $('smp-fig-a').innerHTML = `
      <div class="ph"><span><span class="figtag">Figure A</span> Plumbing check: setting off vs strong setting</span></div>
      <table class="grid">
        <thead><tr><th>offer</th><th class="n">setting off</th><th class="n">${isTopP ? 'top-p = 0.5' : 'repeat_penalty = 3.0'}</th><th>result</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="${allSame ? 'warn-note' : 'sumstrip'}">${R.esc(msg)}</div>`;
    $('smp-fig-c').hidden = true;
  }

  function renderOdds() {
    const p0 = state.baseP / 100;
    const o0 = Smp.oddsFromProb(p0);
    const o1 = o0 * state.oddsRatio;
    const p1 = Smp.probFromOdds(o1);
    const dir = state.oddsRatio > 1 ? 'raises' : state.oddsRatio < 1 ? 'lowers' : 'leaves unchanged';
    $('smp-fig-a').innerHTML = `
      <div class="ph"><span><span class="figtag">Figure A</span> Probability, odds, and odds ratio</span></div>
      <div class="bar-list">
        <div class="bar-row">
          <span class="bar-word">before</span>
          <span class="bar-score">odds ${o0.toFixed(2)}</span>
          <div class="bar-track"><div class="bar-fill bad" style="width:${(p0 * 100).toFixed(1)}%"></div></div>
          <span class="bar-pct">${(p0 * 100).toFixed(1)}%</span>
        </div>
        <div class="bar-row">
          <span class="bar-word">after</span>
          <span class="bar-score">odds ${o1.toFixed(2)}</span>
          <div class="bar-track"><div class="bar-fill bad" style="width:${(p1 * 100).toFixed(1)}%"></div></div>
          <span class="bar-pct">${(p1 * 100).toFixed(1)}%</span>
        </div>
      </div>
      <div class="sumstrip">
        <span><span class="t" data-term="odds_ratio">OR = ${state.oddsRatio.toFixed(2)}</span> (${dir} rejection odds)</span>
        <span>baseline: <b>${(p0 * 100).toFixed(1)}%</b> &rarr; after: <b>${(p1 * 100).toFixed(1)}%</b></span>
      </div>`;
    $('smp-fig-c').hidden = true;
  }

  function orderColHtml(titleHtml, subText, key, res, otherRes, words) {
    const rows = words.map((word, i) => {
      const cut = !res.active[i];
      const diff = res.active[i] !== otherRes.active[i];
      const pct = res.probs[i] * 100;
      return `<div class="bar-row${cut ? ' cut' : ''}${diff ? ' diff' : ''}">
        <span class="bar-word ${cut ? '' : wordClass(i)}">${R.esc(word)}</span>
        <span class="bar-score">${R.fmt(res.scores[i], 1)}</span>
        <div class="bar-track"><div class="bar-fill ${barClass(i)}" style="width:${pct.toFixed(1)}%"></div></div>
        <span class="bar-pct">${cut ? 'cut' : pct.toFixed(1) + '%'}</span>
      </div>`;
    }).join('');
    return `<div class="order-col" data-order-col="${key}">
      <div class="order-head"><span>${titleHtml}</span><span class="small"><b>${res.keptCount}</b> of ${words.length} kept</span></div>
      <div class="order-sub">${R.esc(subText)}</div>
      <div class="bar-list">${rows}</div>
      <div class="order-foot">
        <span>reject readable: <b>${(res.rejectReadable * 100).toFixed(1)}%</b></span>
        <span>unreadable: <b>${(res.unreadable * 100).toFixed(1)}%</b></span>
      </div>
    </div>`;
  }

  function renderOrder() {
    const cmp = Smp.compareOrders({ T: state.T, topP: state.topP, minP: state.minP });
    let diffSummary;
    if (cmp.diffWords.length === 0) {
      diffSummary = `<span>Both orders keep the <b>same ${cmp.tempLast.keptCount} of ${cmp.words.length} words</b>, so their final probabilities match.</span>`;
    } else if (cmp.onlyTempFirst.length > 0 && cmp.onlyTempLast.length === 0) {
      diffSummary = `<span>Survival differs on <b>${cmp.diffWords.length} word${cmp.diffWords.length === 1 ? '' : 's'}</b>: <b>${R.esc(cmp.onlyTempFirst.join(', '))}</b> (kept only when <b>temperature runs first</b>).</span>`;
    } else if (cmp.onlyTempLast.length > 0 && cmp.onlyTempFirst.length === 0) {
      diffSummary = `<span>Survival differs on <b>${cmp.diffWords.length} word${cmp.diffWords.length === 1 ? '' : 's'}</b>: <b>${R.esc(cmp.onlyTempLast.join(', '))}</b> (kept only when <b>temperature runs last</b>).</span>`;
    } else {
      diffSummary = `<span>Kept only in temp-last: <b>${R.esc(cmp.onlyTempLast.join(', '))}</b>; kept only in temp-first: <b>${R.esc(cmp.onlyTempFirst.join(', '))}</b>.</span>`;
    }
    const settingsSummary = `T = ${state.T.toFixed(2)}, top-p = ${state.topP.toFixed(2)}, min-p = ${state.minP.toFixed(2)}`;
    $('smp-fig-a').innerHTML = `
      <div class="ph">
        <span><span class="figtag">Figure A</span> Same settings, two step orders (7-word distribution)</span>
        <span class="mono small">${R.esc(settingsSummary)}</span>
      </div>
      <div class="order-grid">
        ${orderColHtml('<b>Temperature last</b> <span class="small">(llama.cpp default)</span>', 'top-p -> min-p -> temperature', 'temp-last', cmp.tempLast, cmp.tempFirst, cmp.words)}
        ${orderColHtml('<b>Temperature first</b>', 'temperature -> top-p -> min-p', 'temp-first', cmp.tempFirst, cmp.tempLast, cmp.words)}
      </div>
      <div class="sumstrip">${diffSummary}</div>`;

    const max1 = Math.max(...cmp.tempLast.preFilterProbs);
    const maxT = Math.max(...cmp.tempFirst.preFilterProbs);
    let cum1 = 0;
    let cumT = 0;
    const tblRows = cmp.words.map((word, i) => {
      const p1 = cmp.tempLast.preFilterProbs[i];
      const pT = cmp.tempFirst.preFilterProbs[i];
      cum1 += p1;
      cumT += pT;
      const rel1 = max1 > 0 ? (p1 / max1) * 100 : 0;
      const relT = maxT > 0 ? (pT / maxT) * 100 : 0;
      const inLast = cmp.tempLast.active[i];
      const inFirst = cmp.tempFirst.active[i];
      const status = inLast && inFirst
        ? 'both'
        : inFirst
          ? 'temp-first only'
          : inLast
            ? 'temp-last only'
            : 'neither';
      const diff = inLast !== inFirst;
      return `<tr class="${diff ? 'cur' : ''}">
        <td><span class="${inLast || inFirst ? wordClass(i) : 'small'}"><b>${R.esc(word)}</b></span></td>
        <td class="n">${R.fmt(cmp.scores[i], 1)}</td>
        <td class="n">${(p1 * 100).toFixed(1)}% (${(cum1 * 100).toFixed(1)}%)</td>
        <td class="n">${rel1.toFixed(1)}%</td>
        <td class="n">${(pT * 100).toFixed(1)}% (${(cumT * 100).toFixed(1)}%)</td>
        <td class="n">${relT.toFixed(1)}%</td>
        <td>${status}</td>
      </tr>`;
    }).join('');
    const tLabel = `T = ${state.T.toFixed(2)}`;
    $('smp-fig-c').hidden = false;
    $('smp-fig-c').innerHTML = `
      <div class="ph"><span><span class="figtag">Figure C</span> Pre-filter shares (what top-p and min-p measure before cutting)</span></div>
      <table class="grid">
        <thead><tr>
          <th>word</th>
          <th class="n">score</th>
          <th class="n">T = 1 (cumul.)</th>
          <th class="n">T = 1 % of top</th>
          <th class="n">${tLabel} (cumul.)</th>
          <th class="n">${tLabel} % of top</th>
          <th>survives in</th>
        </tr></thead>
        <tbody>${tblRows}</tbody>
      </table>`;
  }

  function render() {
    if (!built) return;
    syncControls();
    if (state.widget === 'order') renderOrder();
    else if (state.widget === 'window') renderWindow();
    else if (state.widget === 'unreadable') renderUnreadable();
    else if (state.widget === 'verify') renderVerify();
    else if (state.widget === 'odds') renderOdds();
    else renderBars();
    renderHooks.forEach((f) => f());
  }

  function init() { build(); render(); }

  root.SamplingLab = { state, set, init, render, onRender: (f) => renderHooks.push(f) };
})(window);
