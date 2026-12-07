// The lab: diagram, activation tiles, sliders, curve, and the Table and Train tabs.
// One state object; every control writes to it through Lab.set(), and render() redraws everything.
(function (root) {
  'use strict';
  const N = root.Neuron, R = root.R;
  const $ = (id) => document.getElementById(id);

  // group: what kind of number it is. Parameters are what training changes; the input is what you feed in;
  // a hyperparameter is a setting you choose. (Only parameters are "parameters" in the glossary sense.)
  const SLIDERS = [
    { key: 'w', term: 'w', name: 'weight', group: 'Parameters (trained)', min: -3, max: 3, step: 0.01, d: 2 },
    { key: 'b', term: 'b', name: 'bias', group: 'Parameters (trained)', min: -6, max: 6, step: 0.01, d: 2 },
    { key: 'x', term: 'x', name: 'offer ($)', group: 'Input (the offer)', min: 0, max: 10, step: 1, d: 0, money: true },
    { key: 'eta', term: 'eta', label: 'η', name: 'learning rate', group: 'Training setting (hyperparameter)', min: 0.01, max: 1, step: 0.01, d: 2 },
  ];

  const state = {
    w: 0.5, b: -2, x: 1, act: 'sigmoid', eta: 0.1, tab: 'table', tabs: ['table'], sliders: ['w', 'b', 'x'],
    epochs: 0, steps: 0, losses: [], last: null,
  };
  const listeners = [];

  const actOf = () => N.ACTIVATIONS[state.act];
  const out = (x) => N.forward(state.w, state.b, x, state.act);
  const accepts = (a) => a >= actOf().threshold;

  // ---------- public API ----------
  // set(): change state. fromTraining: true when the change is a training update (keeps history).
  function set(patch, fromTraining = false, forceReset = false) {
    const wbChanged = ('w' in patch && patch.w !== state.w) || ('b' in patch && patch.b !== state.b);
    Object.assign(state, patch);
    if ((wbChanged && !fromTraining) || forceReset) { state.epochs = 0; state.steps = 0; state.losses = []; state.last = null; listeners.forEach((f) => f('reset')); }
    if (!state.tabs.includes(state.tab)) state.tab = state.tabs[0];
    render();
  }
  const onExternalChange = (f) => listeners.push(f);

  // ---------- diagram ----------
  // The z box shows the formula with symbols, then the same formula with the numbers put in, then the answer.
  // The activation's own arithmetic is a hover (data-tip) on the output box, so the figure stays short.
  const pn = (v) => (v < 0 ? '(' + R.fmt(v) + ')' : R.fmt(v));
  function activationTip(z, a) {
    const e = Math.exp(-z);
    if (state.act === 'sigmoid') return `σ(${R.fmt(z)}) = 1 / (1 + e^${R.fmt(-z)}) = 1 / (1 + ${e > 9999 ? 'a huge number' : R.fmt(e)}) = ${R.fmt(a)}`;
    if (state.act === 'tanh') return `tanh(${R.fmt(z)}) = ${R.fmt(a)}`;
    if (state.act === 'relu') return `ReLU(${R.fmt(z)}) = max(0, ${R.fmt(z)}) = ${R.fmt(a)}`;
    return `a = z = ${R.fmt(a)}`;
  }
  function diagram() {
    const A = actOf(), { z, a } = out(state.x);
    const sym = state.act === 'sigmoid' ? 'σ' : state.act === 'linear' ? 'none' : A.symbol;
    const outLabel = state.act === 'sigmoid' ? 'p = σ(z)' : state.act === 'linear' ? 'a = z' : `a = ${A.symbol}(z)`;
    const outWhat = A.probability ? 'OUTPUT: P(accept)' : 'OUTPUT: a(z), not a probability';
    const tip = R.esc(activationTip(z, a));
    // Hierarchy: the symbols and the formula are what to remember (bold, full colour, class fm);
    // the numbers put into them are the working (grey, class val). No blue here: blue is the interface's.
    const verdict = accepts(a) ? '<tspan class="vv ok">accept</tspan>' : '<tspan class="vv bad">reject</tspan>';
    $('diagram').innerHTML = `
      <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>
      <g style="color:var(--mut)" stroke="currentColor" fill="none" stroke-width="1.5">
        <circle cx="60" cy="70" r="34"/><rect x="225" y="18" width="200" height="104" rx="8"/>
        <line x1="94" y1="70" x2="223" y2="70" marker-end="url(#ar)"/><line x1="325" y1="160" x2="325" y2="124" marker-end="url(#ar)"/>
        <g data-tip="${tip}"><line x1="425" y1="70" x2="543" y2="70" marker-end="url(#ar)"/><rect x="545" y="38" width="200" height="64" rx="8" pointer-events="all"/></g></g>
      <text x="60" y="66" text-anchor="middle" font-size="16" class="fm" data-term="x">x</text>
      <text x="60" y="86" text-anchor="middle" font-size="13" class="val">$${state.x}</text>
      <text x="60" y="120" text-anchor="middle" font-size="11" data-term="input">INPUT (offer)</text>
      <text x="160" y="62" text-anchor="middle" font-size="13" data-term="w"><tspan class="fm">w</tspan><tspan class="val"> = ${R.fmt(state.w)}</tspan></text>
      <text x="325" y="43" text-anchor="middle" font-size="15" class="fm" data-term="z">z = <tspan data-term="w">w</tspan>·<tspan data-term="x">x</tspan> + <tspan data-term="b">b</tspan></text>
      <line x1="241" y1="53" x2="409" y2="53" stroke="var(--line)" stroke-width="1"/>
      <text x="325" y="75" text-anchor="middle" font-size="12" class="val">= ${pn(state.w)} · ${state.x} + ${pn(state.b)}</text>
      <text x="325" y="102" text-anchor="middle" font-size="13" class="val">= ${R.fmt(z)}</text>
      <text x="325" y="176" text-anchor="middle" font-size="13" data-term="b"><tspan class="fm">b</tspan><tspan class="val"> = ${R.fmt(state.b)}</tspan></text>
      <text x="484" y="62" text-anchor="middle" font-size="14" class="fm" data-tip="${tip}" data-term="${state.act === 'sigmoid' ? 'sigmoid' : state.act}">${sym}</text>
      <g data-tip="${tip}">
        <text x="645" y="62" text-anchor="middle" font-size="15" class="fm" data-term="${A.probability ? 'p' : 'activation'}">${outLabel}</text>
        <text x="645" y="84" text-anchor="middle" font-size="13" class="val">= ${R.fmt(a)} ${verdict}</text></g>
      <text x="645" y="120" text-anchor="middle" font-size="11">${outWhat}</text>`;
  }

  // ---------- activation tiles ----------
  function tiles() {
    const fx = { linear: 'a(z) = z', sigmoid: 'σ(z) = 1/(1+e^−z)', tanh: 'tanh(z), −1 to 1', relu: 'ReLU(z) = max(0, z)' };
    $('tiles').innerHTML = Object.entries(N.ACTIVATIONS).map(([k, A]) => {
      const pts = []; let lo = Infinity, hi = -Infinity;
      for (let i = 0; i <= 40; i++) { const zz = -4 + i * 0.2, v = A.fn(zz); pts.push([zz, v]); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const X = (zz) => 4 + (zz + 4) / 8 * 142, Y = (v) => 36 - (v - lo) / ((hi - lo) || 1) * 32;
      const d = pts.map(([zz, v], i) => (i ? 'L' : 'M') + X(zz).toFixed(1) + ',' + Y(v).toFixed(1)).join('');
      const th = Y(A.threshold);
      return `<button type="button" class="tile${k === state.act ? ' on' : ''}" data-act="${k}" role="radio" aria-checked="${k === state.act}">
        <span class="tn" data-term="${k === 'sigmoid' ? 'sigmoid' : k}">${A.name}</span>
        <svg viewBox="0 0 150 40" preserveAspectRatio="none"><line x1="75" y1="2" x2="75" y2="38" stroke="var(--line)"/>
          <line x1="4" y1="${th}" x2="146" y2="${th}" stroke="var(--line)" stroke-dasharray="3 3"/>
          <path d="${d}" fill="none" stroke="var(--out)" stroke-width="2"/></svg>
        <span class="tf">${fx[k]} · accept if ≥ ${A.threshold}</span></button>`;
    }).join('');
    $('act').innerHTML = Object.entries(N.ACTIVATIONS).map(([k, A]) => `<option value="${k}"${k === state.act ? ' selected' : ''}>${A.name}</option>`).join('');
  }

  // ---------- sliders + typed values ----------
  function buildSliders() {
    let lastGroup = null;
    $('sliders').innerHTML = SLIDERS.map((s) => {
      const head = s.group !== lastGroup ? `<div class="sgroup" data-group="${s.group}">${s.group}</div>` : '';
      lastGroup = s.group;
      return `${head}<div class="sli" id="sli-${s.key}">
      <div class="srow"><span class="sl"><span class="t" data-term="${s.term}">${s.label || s.key}</span><span class="sn">${s.name}</span></span>
        <input type="range" id="r-${s.key}" min="${s.min}" max="${s.max}" step="${s.step}" aria-label="${s.name}">
        <input type="number" id="n-${s.key}" step="${s.step}" aria-label="${s.name} value"></div>
      ${s.key === 'w' || s.key === 'b' ? `<div class="ticks"><span>${s.min}</span><span>0</span><span>${s.max}</span></div>` : ''}</div>`;
    }).join('');
    for (const s of SLIDERS) {
      $('r-' + s.key).addEventListener('input', (e) => set({ [s.key]: Number(e.target.value) }));
      $('n-' + s.key).addEventListener('change', (e) => {
        let v = Number(e.target.value);
        if (!Number.isFinite(v)) return;
        if (s.key === 'x') v = Math.min(10, Math.max(0, Math.round(v)));
        if (s.key === 'eta') v = Math.max(0.0001, v);
        set({ [s.key]: v });
      });
    }
  }
  // A slider shows only in the lessons that teach it. A group heading shows when any of its sliders does.
  function showSliders() {
    for (const s of SLIDERS) $('sli-' + s.key).hidden = !state.sliders.includes(s.key);
    for (const h of $('sliders').querySelectorAll('.sgroup')) {
      h.hidden = !SLIDERS.some((s) => s.group === h.dataset.group && state.sliders.includes(s.key));
    }
  }
  function syncSliders() {
    showSliders();
    for (const s of SLIDERS) {
      const v = state[s.key], r = $('r-' + s.key), n = $('n-' + s.key);
      r.value = Math.min(s.max, Math.max(s.min, v));
      if (document.activeElement !== n) n.value = s.d ? Number(v.toFixed(s.d === 2 ? 3 : s.d)) : v;
      const outside = v < s.min || v > s.max;
      n.classList.toggle('out', outside);
      n.title = outside ? 'beyond the slider range; the slider is pinned at its end' : '';
    }
  }

  const usd = (v) => (v < 0 ? '−' : '') + '$' + R.fmt(Math.abs(v));
  // Figure C keeps one line: the verdict and where the decision boundary is. The arithmetic is in Figure A.
  function arith() {
    const { a } = out(state.x), A = actOf();
    const verdict = accepts(a) ? `<b class="ok">accept</b>` : `<b class="bad">reject</b>`;
    const ff = state.act === 'sigmoid' || state.act === 'tanh' ? N.fiftyFifty(state.w, state.b) : null;
    const off = ff !== null && (ff < 0 || ff > 10) ? ', off the chart' : '';
    $('arith').innerHTML = `<div>${verdict} <span class="small">(accept if ${A.probability ? 'p' : 'a'} ≥ ${A.threshold})</span>` +
      (ff !== null ? ` <span class="small"> · <span class="t" data-term="fifty">decision boundary</span>: x = −b/w = ${usd(ff)}${off}</span>` : state.w === 0 ? ' <span class="small">· w = 0: the offer has no effect</span>' : '') + '</div>';
  }

  // ---------- curve ----------
  function curve() {
    const A = actOf(); let lo, hi;
    if (A.range) [lo, hi] = A.range;
    else {
      const vals = N.OFFERS.map((o) => out(o).a).concat([A.threshold]);
      lo = Math.min(...vals); hi = Math.max(...vals);
      const pad = (hi - lo) * 0.08 || 1; lo -= pad; hi += pad;
    }
    const L = 50, Rr = 322, T = 12, B = 214;
    const X = (o) => L + o / 10 * (Rr - L), Y = (v) => B - (v - lo) / (hi - lo) * (B - T);
    let d = ''; for (let i = 0; i <= 200; i++) { const o = i / 20; d += (i ? 'L' : 'M') + X(o).toFixed(1) + ',' + Y(out(o).a).toFixed(1); }
    let ticks = ''; for (let o = 0; o <= 10; o += 1) ticks += `<line x1="${X(o)}" y1="${B}" x2="${X(o)}" y2="${B + 4}" stroke="var(--mut)"/>` + (o % 2 === 0 ? `<text x="${X(o)}" y="${B + 16}" font-size="11" text-anchor="middle">$${o}</text>` : '');
    const yt = [lo, A.threshold, hi].map((v) => `<text x="${L - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end">${R.fmt(v, Math.abs(v) < 10 ? 2 : 0)}</text>`).join('');
    const ff = N.fiftyFifty(state.w, state.b);
    const hasBoundary = state.act === 'sigmoid' || state.act === 'tanh';
    const ffOn = hasBoundary && ff !== null && ff >= 0 && ff <= 10;
    // Label the dotted line where the curve is not: lower right of a line in the left half, upper left otherwise.
    const ffLeft = ffOn && X(ff) > 220;
    const ffLine = ffOn ? `<line x1="${X(ff)}" y1="${T}" x2="${X(ff)}" y2="${B}" stroke="var(--ref)" stroke-width="2" stroke-dasharray="2 4"/>` +
      `<text x="${X(ff) + (ffLeft ? -5 : 5)}" y="${ffLeft ? T + 10 : B - 6}" font-size="10" text-anchor="${ffLeft ? 'end' : 'start'}" style="fill:var(--ref)" data-term="fifty">decision boundary ${usd(ff)}</text>` : '';
    const ylab = A.probability ? 'P(accept) = σ(z)' : state.act === 'linear' ? 'a(z) = z, not a probability' : `a(z) = ${A.name}, not a probability`;
    const cur = out(state.x).a;
    $('curve').innerHTML = `
      <line x1="${L}" y1="${B}" x2="${Rr}" y2="${B}" stroke="var(--line)"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" stroke="var(--line)"/>
      <line x1="${L}" y1="${Y(A.threshold)}" x2="${Rr}" y2="${Y(A.threshold)}" stroke="var(--mut)" stroke-dasharray="4 4"/>
      ${ffLine}${ticks}${yt}
      <path d="${d}" fill="none" stroke="var(--out)" stroke-width="2.5"/>
      ${N.OFFERS.map((o) => `<circle class="pt" cx="${X(o)}" cy="${Math.max(T, Math.min(B, Y(out(o).a)))}" r="3" fill="var(--out)" stroke="var(--panel)" stroke-width="1"/>`).join('')}
      <circle cx="${X(state.x)}" cy="${Math.max(T, Math.min(B, Y(cur)))}" r="5.5" fill="var(--acc2)"/>
      <text x="${(L + Rr) / 2}" y="${B + 36}" font-size="12" text-anchor="middle" data-term="x">Offer to the responder ($ of a $10 pot)</text>
      <text x="12" y="${(T + B) / 2}" font-size="12" text-anchor="middle" transform="rotate(-90 12 ${(T + B) / 2})" data-term="${A.probability ? 'p' : 'activation'}">${ylab}</text>`;
    // The legend names every mark on the plot; the long definitions are on hover (glossary), so the plot stays clear.
    const bnd = !hasBoundary ? '' : ff === null ? 'none (w = 0)' : ffOn ? usd(ff) : `${usd(ff)}, off the chart`;
    $('curve-key').innerHTML = `<span><i class="kdot"></i> current offer ($${state.x})</span>` +
      (bnd ? `<span><i class="kdash"></i> <span class="t" data-term="fifty">decision boundary</span> (${bnd})</span>` : '') +
      `<span><i class="kthr"></i> <span class="t" data-term="threshold">decision threshold</span> (accept if ${A.probability ? 'p' : 'a'} ≥ ${A.threshold})</span>` +
      `<span><i class="kline"></i> the neuron's output</span>` +
      `<span><i class="kpt"></i> the whole-dollar offers, $0 to $10</span>`;
  }

  // ---------- tabs ----------
  const TAB_NAMES = { table: 'Table', train: 'Train', code: 'Code' };
  // What each view of the tabbed panel is called: a table is a Table, the code is a Listing, the trainer is Figure E.
  const TAB_TAGS = { table: 'Table A', train: 'Figure E', code: 'Listing A' };
  function tabbar() {
    $('fig-b').hidden = state.tab === 'code';  // the code trains a sigmoid; give the code room
    $('tabbar').innerHTML = `<span class="figtag">${TAB_TAGS[state.tab]}</span>` + state.tabs.map((t) => `<button type="button" role="tab" data-tab="${t}" class="${t === state.tab ? 'on' : ''}" aria-selected="${t === state.tab}">${TAB_NAMES[t]}</button>`).join('');
    for (const t of ['table', 'train', 'code']) $('tab-' + t).hidden = t !== state.tab;
  }

  function table() {
    const A = actOf(), lab = state.tabs.includes('train');
    let rows = '';
    for (const o of N.OFFERS) {
      const { z, a } = out(o), acc = accepts(a), y = N.label(o);
      rows += `<tr class="${o === state.x ? 'cur' : ''}"><td>$${o}</td><td class="n">${R.fmt(z)}</td>` +
        (state.act === 'sigmoid' ? `<td class="n">${Math.exp(-z) > 999 ? '&gt;999' : R.fmt(Math.exp(-z))}</td>` : '') +
        `<td class="n">${R.fmt(a)}</td><td class="${acc ? 'ok' : 'bad'}">${acc ? 'accept' : 'reject'}</td>` +
        (lab ? `<td class="n">${y}</td><td>${(acc ? 1 : 0) === y ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>'}</td>` : '') + '</tr>';
    }
    $('tab-table').innerHTML = `<table class="grid"><thead><tr><th>offer x</th><th class="n">z</th>` +
      (state.act === 'sigmoid' ? `<th class="n">e<sup>−z</sup></th>` : '') +
      `<th class="n">${A.probability ? 'p = σ(z)' : 'a(z)'}</th><th>leans</th>` +
      (lab ? `<th class="n"><span class="t" data-term="y">target y</span></th><th>matches y?</th>` : '') + `</tr></thead><tbody>${rows}</tbody></table>`;
  }

  function train() {
    const el = $('tab-train');
    if (!state.tabs.includes('train')) { el.innerHTML = ''; return; }
    const ok = state.act === 'sigmoid';
    const s = state.last;
    let last = '<p class="small">Press "1 step on this x" to see the arithmetic of one step.</p>';
    if (s) {
      const lines = [
        `\\T{z}{z} &= \\T{z}{\\T{w}{w}\\cdot \\T{x}{x} + \\T{b}{b}} = ${R.tn(s.w, 3)}\\cdot ${s.x} + ${R.tn(s.b, 3, true)} = ${R.tn(s.z, 3)}`,
        `\\T{p}{p} &= \\T{sigmoid}{\\sigma}(\\T{z}{z}) = \\sigma(${R.tn(s.z, 3)}) = ${R.tn(s.p, 3)}`,
        `\\T{error}{\\T{p}{p} - \\T{y}{y}} &= ${R.tn(s.p, 3)} - ${s.y} = ${R.tn(s.error, 3)}`,
        `\\T{dldw}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{w}{w}}} &= (\\T{error}{\\T{p}{p} - \\T{y}{y}})\\,\\T{x}{x} = ${R.tn(s.error, 3)} \\times ${s.x} = ${R.tn(s.gradW, 3)}`,
        `\\T{dldb}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{b}{b}}} &= \\T{error}{\\T{p}{p} - \\T{y}{y}} = ${R.tn(s.error, 3)}`,
        `\\T{w}{w} &\\leftarrow \\T{update}{\\T{w}{w} - \\T{eta}{\\eta}\\,\\T{dldw}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{w}{w}}}} = ${R.tn(s.w, 3)} - ${R.tn(s.eta, 2)} \\times ${R.tn(s.gradW, 3, true)} = \\mathbf{${R.tn(s.wNew, 3)}}`,
        `\\T{b}{b} &\\leftarrow \\T{update}{\\T{b}{b} - \\T{eta}{\\eta}\\,\\T{dldb}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{b}{b}}}} = ${R.tn(s.b, 3)} - ${R.tn(s.eta, 2)} \\times ${R.tn(s.error, 3, true)} = \\mathbf{${R.tn(s.bNew, 3)}}`,
        `\\T{p}{p}(\\$${s.x}) &: ${R.tn(s.p, 3)} \\to ${R.tn(s.pNew, 3)}`,
      ];
      const plain = [
        `z      = w*x + b = ${R.fmt(s.w, 3)}*${s.x} + ${R.fmt(s.b, 3)} = ${R.fmt(s.z, 3)}`,
        `p      = sigma(z) = ${R.fmt(s.p, 3)}`,
        `error  = p - y = ${R.fmt(s.p, 3)} - ${s.y} = ${R.fmt(s.error, 3)}`,
        `dL/dw  = error * x = ${R.fmt(s.error, 3)} * ${s.x} = ${R.fmt(s.gradW, 3)}`,
        `dL/db  = error = ${R.fmt(s.error, 3)}`,
        `w new  = ${R.fmt(s.w, 3)} - ${s.eta} * ${R.fmt(s.gradW, 3)} = ${R.fmt(s.wNew, 3)}`,
        `b new  = ${R.fmt(s.b, 3)} - ${s.eta} * ${R.fmt(s.error, 3)} = ${R.fmt(s.bNew, 3)}`,
        `p($${s.x}): ${R.fmt(s.p, 3)} -> ${R.fmt(s.pNew, 3)}`,
      ];
      last = `<div class="lastmath">${R.tex('\\begin{aligned}' + lines.join('\\\\') + '\\end{aligned}', true)}</div>
        <details class="dbg plaintext"><summary>plain-text version</summary><pre>${plain.join('\n')}</pre></details>`;
    }
    el.innerHTML = `
      <div class="trainbar"><span><span class="t" data-term="label">label rule</span>: ${R.tex('\\T{y}{y} = 1 \\text{ if } \\T{x}{x} \\ge 5 \\text{ else } 0')}</span>
        <span class="small">example: offer $${state.x}, target y = ${N.label(state.x)} (change x with its slider)</span></div>
      ${ok ? '' : '<p class="disabled-note">Training here uses the sigmoid (the error p − y only holds for sigmoid with cross-entropy). Pick sigmoid to train.</p>'}
      <div class="trainbar">
        <button type="button" data-train="step" ${ok ? '' : 'disabled'}>1 step on this x</button>
        <button type="button" data-train="epoch" ${ok ? '' : 'disabled'}>1 epoch (all offers $0 to $10)</button>
        <button type="button" data-train="100" ${ok ? '' : 'disabled'}>100 epochs</button>
        <button type="button" data-train="start" ${ok ? '' : 'disabled'}>start from w = 0.1, b = 0</button></div>
      <div class="stats"><span><span class="t" data-term="loss">loss</span> <b>${R.fmt(N.loss(state.w, state.b), 3)}</b></span>
        <span><span class="t" data-term="epoch">epochs</span> <b>${state.epochs}</b></span><span><span class="t" data-term="step">steps</span> <b>${state.steps}</b></span>
        <span><span class="t" data-term="eta">η</span> <b>${state.eta}</b></span></div>
      ${last}`;
  }

  function doTrain(kind) {
    if (kind === 'start') { set({ w: 0.1, b: 0 }); return; }
    if (kind === 'step') {
      const s = N.step(state.w, state.b, state.x, state.eta);
      state.steps++; state.last = s; set({ w: s.wNew, b: s.bNew }, true); return;
    }
    const n = kind === 'epoch' ? 1 : 100;
    let { w, b } = state, last = null;
    for (let i = 0; i < n; i++) { const r = N.epoch(w, b, state.eta); w = r.w; b = r.b; last = r.last; state.losses.push(N.loss(w, b)); }
    state.epochs += n; state.steps += n * N.OFFERS.length; state.last = null;
    set({ w, b }, true);
    listeners.forEach((f) => f('trained'));
  }

  // ---------- render all ----------
  const renderHooks = [];
  function render() {
    diagram(); tiles(); syncSliders(); arith(); curve(); tabbar(); table(); train();
    renderHooks.forEach((f) => f());
  }

  function init() {
    buildSliders();
    $('act').addEventListener('change', (e) => set({ act: e.target.value }));
    $('tiles').addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (t) set({ act: t.dataset.act }); });
    $('tabbar').addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (t) set({ tab: t.dataset.tab }); });
    $('tab-train').addEventListener('click', (e) => { const t = e.target.closest('[data-train]'); if (t && !t.disabled) doTrain(t.dataset.train); });
    render();
  }

  root.Lab = { state, set, init, render, onExternalChange, onRender: (f) => renderHooks.push(f) };
})(window);
