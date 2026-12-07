// Lesson pages (#/1, #/2 ...), the reading and math columns, hover definitions, the glossary drawer.
(function (root) {
  'use strict';
  const { LESSONS, GLOSSARY, Lab, SamplingLab, R } = root;
  const $ = (id) => document.getElementById(id);
  let cur = LESSONS[0];

  function lessonFromHash() {
    const n = Number((location.hash.match(/^#\/(\d+)/) || [])[1]);
    return LESSONS.find((l) => l.id === n) || LESSONS[0];
  }

  // Terms as two lists: symbols (variables, one per line, by symbol) and words (A to Z).
  // A leading symbol or digit does not decide where a word files: '∂ (partial)' files under d (sort: 'del').
  const sortKey = (g) => String(g.sort || g.sym || g.label).toLowerCase().replace(/^[^a-z0-9\u0370-\u03ff]+/, '');
  const byKey = (a, b) => sortKey(a[1]).localeCompare(sortKey(b[1]), 'en');
  function termLists(entries, withLesson) {
    const sym = entries.filter(([, g]) => g.kind === 'symbol').sort(byKey);
    const words = entries.filter(([, g]) => g.kind !== 'symbol').sort(byKey);
    const tag = (g) => (withLesson ? ` <span class="small">lesson ${g.lesson}</span>` : '');
    const dt = (id, g, head) => `<dt><span class="t new" data-term="${id}">${head}</span>${tag(g)}</dt><dd>${R.esc(g.def)}</dd>`;
    let h = '';
    if (sym.length) h += `<h4 class="tg">Symbols</h4><dl class="terms">${sym.map(([id, g]) => dt(id, g, `<i class="sym">${R.esc(g.sym)}</i> <span class="symname">${R.esc(g.name)}</span>`)).join('')}</dl>`;
    if (words.length) h += `<h4 class="tg">Terms, A to Z</h4><dl class="terms">${words.map(([id, g]) => dt(id, g, R.esc(g.label))).join('')}</dl>`;
    return h;
  }

  function mathRow(m) {
    const tag = m.branch ? ` <span class="branch ${R.esc(m.branch)}">${R.esc(m.branch)}</span>` : '';
    return `<div class="mathrow">${m.title ? `<div class="mtitle">${R.esc(m.title)}${tag}</div>` : ''}${R.tex(m.tex, true)}` +
      (m.note ? `<div class="note">${R.esc(m.note)}</div>` : '') +
      `<details class="dbg plaintext"><summary>plain text</summary><pre>${R.esc(m.text)}</pre></details></div>`;
  }

  // Author checks, shown in debug mode: ids the lesson uses that the glossary does not define.
  function lint(lesson) {
    const used = new Set([...lesson.reading.matchAll(/\{\{(\w+)/g)].map((m) => m[1]));
    for (const t of lesson.reading.matchAll(/\\T\{(\w+)\}/g)) used.add(t[1]);
    for (const m of lesson.math) for (const t of m.tex.matchAll(/\\T\{(\w+)\}/g)) used.add(t[1]);
    for (const id of lesson.newTerms) used.add(id);
    const missing = [...used].filter((id) => !GLOSSARY[id]);
    return missing.length ? `UNDEFINED TERM IDS: ${missing.join(', ')}` : `all ${used.size} term ids used here are defined`;
  }

  function populateLessons() {
    $('lesson-title').innerHTML = LESSONS.map((l) =>
      `<option value="${l.id}">Lesson ${l.id} of ${LESSONS.length}: ${R.esc(l.title)}</option>`).join('');
  }

  function show(lesson, resetLab) {
    cur = lesson;
    const i = LESSONS.indexOf(lesson);
    $('lesson-title').value = String(lesson.id);
    document.title = `Lesson ${lesson.id}: ${lesson.title}`;
    $('prev').disabled = i === 0;
    $('next').disabled = i === LESSONS.length - 1;
    const isSampling = lesson.mode === 'sampling';
    $('neuron-lab').hidden = isSampling;
    $('sampling-lab').hidden = !isSampling;
    $('reading').innerHTML = `<h2 style="color:var(--fg);font-size:19px">${R.esc(lesson.title)}</h2>` + R.markup(lesson.reading, GLOSSARY, lesson.newTerms);
    $('reading').scrollTop = 0;
    const main = lesson.math.filter((m) => m.group !== 'rules'), alg = lesson.math.filter((m) => m.group === 'rules');
    $('math').innerHTML = main.map(mathRow).join('') +
      (alg.length ? `<details class="rules"><summary>Math rules used here (${alg.length})</summary>${alg.map(mathRow).join('')}</details>` : '');
    $('newterms').innerHTML = termLists(lesson.newTerms.filter((id) => GLOSSARY[id]).map((id) => [id, GLOSSARY[id]]), false);
    if (resetLab) resetToStart();
    debugReadout();
  }

  function resetToStart() {
    const s = cur.start;
    if (cur.mode === 'sampling') {
      SamplingLab.set(Object.assign({
        widget: cur.widget || 'bars',
        sliders: cur.sliders.slice(),
        switches: (cur.switches || []).slice(),
      }, s), true);
      return;
    }
    Lab.state.tabs = cur.tabs.slice();
    Lab.state.sliders = cur.sliders.slice();
    Lab.set({ w: s.w, b: s.b, x: s.x, act: s.act, eta: s.eta, tab: s.tab }, false, true);
  }

  // ---------- hover callouts ----------
  // Walks from the hovered element up through ancestors, collecting up to maxHoverStack unique
  // [data-term] entries innermost-first so nested symbols and enclosing expressions share one popup.
  const HINTS_KEY = 'one-neuron-hints';
  const THEME_KEY = 'one-neuron-theme';
  let maxHoverStack = 3;
  let hintsOn = true;
  let themeMode = 'auto';
  function collectTerms(startEl) {
    const out = [], seen = new Set();
    let curEl = startEl && startEl.closest ? startEl.closest('[data-term]') : null;
    while (curEl && out.length < maxHoverStack) {
      const id = curEl.getAttribute('data-term');
      if (id && !seen.has(id) && GLOSSARY[id]) {
        seen.add(id);
        out.push({ id, g: GLOSSARY[id], el: curEl });
      }
      curEl = curEl.parentNode && curEl.parentNode.closest ? curEl.parentNode.closest('[data-term]') : null;
    }
    return out;
  }

  let hideCallout = () => {};
  function bindCallout() {
    const pop = $('callout');
    let activeEl = null;
    const clearActive = () => { if (activeEl) { activeEl.classList.remove('term-active'); activeEl = null; } };
    hideCallout = () => { clearActive(); pop.hidden = true; };
    document.addEventListener('mouseleave', hideCallout);
    document.addEventListener('mouseover', (e) => {
      if (!hintsOn) { hideCallout(); return; }
      const terms = collectTerms(e.target);
      const tipEl = e.target.closest && e.target.closest('[data-tip]');
      if (!terms.length && !tipEl) { hideCallout(); return; }
      clearActive();
      if (terms.length && terms[0].el.closest && terms[0].el.closest('.katex')) {
        activeEl = terms[0].el;
        activeEl.classList.add('term-active');
      }
      let html = terms.map(({ id, g }, i) => {
        const where = g.lesson === cur.id ? 'new in this lesson' : g.lesson > LESSONS.length ? 'parked for a later lesson' : `from lesson ${g.lesson}`;
        const ctx = i > 0 ? '<div class="ctx">part of</div>' : '';
        return `<div class="term-entry${i > 0 ? ' sep' : ''}">${ctx}<b>${R.esc(g.label)}</b><div>${R.esc(g.def)}</div>` +
          `<div class="src">${where}</div><div class="dbg src">term id: ${R.esc(id)}</div></div>`;
      }).join('');
      // data-tip: the arithmetic with the numbers on screen right now
      if (tipEl) html += `<div class="tip${terms.length ? ' sep' : ''}"><span class="src">with these numbers</span><div class="mono">${R.esc(tipEl.getAttribute('data-tip'))}</div></div>`;
      pop.innerHTML = html;
      pop.hidden = false;
      const r = (terms.length ? terms[0].el : tipEl).getBoundingClientRect();
      const pw = pop.offsetWidth || 360;
      const ph = pop.offsetHeight || 0;
      const left = Math.min(window.innerWidth - pw - 8, Math.max(8, r.left));
      let top = r.bottom + 8;
      if (top + ph > window.innerHeight - 8) top = Math.max(8, r.top - ph - 8);
      pop.style.left = left + 'px'; pop.style.top = top + 'px';
    });
  }

  // ---------- glossary drawer ----------
  // Search looks at the label, the symbol and its name, the definition and the "aka" names.
  const searchText = (g) => [g.label, g.sym, g.name, g.def, g.aka].filter(Boolean).join(' ').toLowerCase();
  function glossary(query = '') {
    const q = query.trim().toLowerCase();
    const byLesson = {};
    for (const [id, g] of Object.entries(GLOSSARY)) {
      if (q && !searchText(g).includes(q)) continue;
      (byLesson[g.lesson] = byLesson[g.lesson] || []).push([id, g]);
    }
    const html = Object.keys(byLesson).sort((a, b) => a - b).map((n) =>
      `<h3>${Number(n) > LESSONS.length ? 'Parked for later' : 'Lesson ' + n}</h3>` + termLists(byLesson[n], false)).join('');
    $('glossary-body').innerHTML = html || `<p class="nomatch">Nothing matches "${R.esc(query)}".</p>`;
  }

  // ---------- boolean toggle helpers & debug mode ----------
  const setToggle = (btn, on) => {
    if (!btn) return;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', String(on));
  };
  function setHints(on, save) {
    hintsOn = on;
    document.body.classList.toggle('no-hints', !on);
    setToggle($('toggle-hints'), on);
    if (!on) hideCallout();
    if (save) {
      try { localStorage.setItem(HINTS_KEY, on ? '1' : '0'); }
      catch (e) { console.warn('one-neuron: could not save the hints setting:', e.message); }
    }
    debugReadout();
  }
  function setMaxHoverStack(v) {
    const n = Math.max(1, Math.min(6, Math.round(Number(v))));
    if (!Number.isFinite(n)) return;
    maxHoverStack = n;
    const inp = $('dbg-max-stack');
    if (inp && document.activeElement !== inp) inp.value = String(n);
    debugReadout();
  }
  function setTheme(mode, save) {
    const m = mode === 'light' || mode === 'dark' ? mode : 'auto';
    themeMode = m;
    if (m === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', m);
    for (const b of document.querySelectorAll('[data-theme-set]')) {
      const bm = b.getAttribute('data-theme-set') || 'auto';
      const active = bm === m;
      b.classList.toggle('on', active);
      b.setAttribute('aria-pressed', String(active));
    }
    if (save) {
      try { localStorage.setItem(THEME_KEY, m); }
      catch (e) { console.warn('one-neuron: could not save the theme setting:', e.message); }
    }
    if ($('styleguide') && !$('styleguide').hidden && root.StyleGuide) root.StyleGuide.render($('styleguide'));
    debugReadout();
  }
  root.AppTheme = { set: setTheme, get: () => themeMode };

  const DEBUG_KEY = 'one-neuron-debug';
  let debugSaved = true;
  function debugReadout() {
    const info = $('dbg-info');
    if (!info) return;
    const isSmp = cur.mode === 'sampling';
    const S = isSmp ? SamplingLab.state : Lab.state;
    const stateStr = isSmp
      ? `w=${S.w} b=${S.b} x=${S.x} T=${S.T} topK=${S.topK} topP=${S.topP} minP=${S.minP} order=${S.order} shift=${S.shift} rp=${S.repeatPenalty}`
      : `w=${S.w} b=${S.b} x=${S.x} η=${S.eta} act=${S.act} tab=${S.tab} · steps=${S.steps} epochs=${S.epochs}`;
    info.innerHTML = `<b>debug</b> · lesson ${cur.id} · ${stateStr} · theme=${themeMode} hints=${hintsOn ? 'on' : 'off'} maxHoverStack=${maxHoverStack}<br>` +
      `${R.esc(lint(cur))}${debugSaved ? '' : ' · (could not save this setting: localStorage is blocked)'}<br>` +
      `handles: Figures A-${isSmp ? 'C' : 'D, Table A / Figure E / Listing A (the tabbed panel)'}, in the lab, R1.. reading sections, M1.. math rows`;
  }
  const setActiveLab = (patch) => (cur.mode === 'sampling' ? SamplingLab.set(patch) : Lab.set(patch));
  // Live runtime config exposed on window.Debug while debug mode is on.
  const debugApi = {
    get maxHoverStack() { return maxHoverStack; },
    set maxHoverStack(v) { setMaxHoverStack(v); },
    get hintsOn() { return hintsOn; },
    set hintsOn(v) { setHints(Boolean(v), true); },
    get theme() { return themeMode; },
    set theme(v) { setTheme(String(v), true); },
    get lesson() { return cur.id; },
    set lesson(v) { const n = Number(v); if (LESSONS.some((l) => l.id === n)) location.hash = '#/' + n; },
    get w() { return (cur.mode === 'sampling' ? SamplingLab.state : Lab.state).w; },
    set w(v) { if (Number.isFinite(Number(v))) setActiveLab({ w: Number(v) }); },
    get b() { return (cur.mode === 'sampling' ? SamplingLab.state : Lab.state).b; },
    set b(v) { if (Number.isFinite(Number(v))) setActiveLab({ b: Number(v) }); },
    get x() { return (cur.mode === 'sampling' ? SamplingLab.state : Lab.state).x; },
    set x(v) { if (Number.isFinite(Number(v))) setActiveLab({ x: Math.min(10, Math.max(0, Math.round(Number(v)))) }); },
    get eta() { return Lab.state.eta; },
    set eta(v) { if (Number.isFinite(Number(v)) && Number(v) > 0) Lab.set({ eta: Number(v) }); },
    get act() { return Lab.state.act; },
    set act(v) { if (root.Neuron && root.Neuron.ACTIVATIONS[v]) Lab.set({ act: v }); },
    get T() { return SamplingLab.state.T; },
    set T(v) { if (Number.isFinite(Number(v)) && Number(v) >= 0) SamplingLab.set({ T: Number(v) }); },
    get topK() { return SamplingLab.state.topK; },
    set topK(v) { if (Number.isFinite(Number(v))) SamplingLab.set({ topK: Math.max(0, Math.round(Number(v))) }); },
    get topP() { return SamplingLab.state.topP; },
    set topP(v) { if (Number.isFinite(Number(v))) SamplingLab.set({ topP: Math.min(1, Math.max(0.1, Number(v))) }); },
    get minP() { return SamplingLab.state.minP; },
    set minP(v) { if (Number.isFinite(Number(v))) SamplingLab.set({ minP: Math.min(1, Math.max(0, Number(v))) }); },
    get repeatLastN() { return SamplingLab.state.repeatLastN; },
    set repeatLastN(v) { if (Number.isFinite(Number(v))) SamplingLab.set({ repeatLastN: Math.max(0, Math.round(Number(v))) }); },
    get repeatPenalty() { return SamplingLab.state.repeatPenalty; },
    set repeatPenalty(v) { if (Number.isFinite(Number(v))) SamplingLab.set({ repeatPenalty: Number(v) }); },
    get presPenalty() { return SamplingLab.state.presPenalty; },
    set presPenalty(v) { if (Number.isFinite(Number(v))) SamplingLab.set({ presPenalty: Number(v) }); },
    get freqPenalty() { return SamplingLab.state.freqPenalty; },
    set freqPenalty(v) { if (Number.isFinite(Number(v))) SamplingLab.set({ freqPenalty: Number(v) }); },
    reset() { resetToStart(); },
  };
  function setStyleGuide(on) {
    $('styleguide').hidden = !on;
    setToggle($('open-styleguide'), on);
    if (on) {
      setGlossary(false);
      if (root.StyleGuide) root.StyleGuide.render($('styleguide'));
    }
  }
  function setGlossary(on) {
    $('glossary').hidden = !on;
    setToggle($('open-glossary'), on);
    if (on) {
      if (!$('styleguide').hidden) { $('styleguide').hidden = true; setToggle($('open-styleguide'), false); }
      $('glossary-search').focus();
    }
  }
  function setDebug(on, save) {
    document.body.classList.toggle('debug', on);
    setToggle($('debug-toggle'), on);
    if (on) root.Debug = debugApi;
    else delete root.Debug;
    if (!on && !$('styleguide').hidden) setStyleGuide(false);
    if (save) {
      try { localStorage.setItem(DEBUG_KEY, on ? '1' : '0'); debugSaved = true; }
      catch (e) { debugSaved = false; console.warn('one-neuron: could not save the debug setting:', e.message); }
    }
    debugReadout();
  }

  function init() {
    Lab.init();
    SamplingLab.init();
    populateLessons();
    bindCallout();
    glossary();
    let wasDebug = '0', wasHints = '1', wasTheme = 'auto';
    try {
      wasDebug = localStorage.getItem(DEBUG_KEY) || '0';
      const savedHints = localStorage.getItem(HINTS_KEY);
      if (savedHints !== null) wasHints = savedHints;
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme) wasTheme = savedTheme;
    } catch (e) { debugSaved = false; console.warn('one-neuron: could not read saved settings:', e.message); }
    setTheme(wasTheme, false);
    setHints(wasHints !== '0', false);
    setDebug(wasDebug === '1', false);
    for (const b of document.querySelectorAll('#theme-seg [data-theme-set]')) {
      b.addEventListener('click', () => setTheme(b.getAttribute('data-theme-set'), true));
    }
    $('dbg-max-stack').addEventListener('change', (e) => setMaxHoverStack(e.target.value));
    $('dbg-max-stack').addEventListener('input', (e) => setMaxHoverStack(e.target.value));
    $('toggle-hints').addEventListener('click', () => setHints(!hintsOn, true));
    $('debug-toggle').addEventListener('click', () => setDebug(!document.body.classList.contains('debug'), true));
    Lab.onRender(debugReadout);
    SamplingLab.onRender(debugReadout);
    $('lesson-title').addEventListener('change', (e) => { location.hash = '#/' + e.target.value; });
    $('open-glossary-2').addEventListener('click', (e) => { e.preventDefault(); setGlossary(true); });
    $('prev').addEventListener('click', () => { const i = LESSONS.indexOf(cur); if (i > 0) location.hash = '#/' + LESSONS[i - 1].id; });
    $('next').addEventListener('click', () => { const i = LESSONS.indexOf(cur); if (i < LESSONS.length - 1) location.hash = '#/' + LESSONS[i + 1].id; });
    $('reset-lesson').addEventListener('click', resetToStart);
    $('open-glossary').addEventListener('click', () => setGlossary($('glossary').hidden));
    $('open-styleguide').addEventListener('click', () => setStyleGuide($('styleguide').hidden));
    $('glossary-search').addEventListener('input', (e) => glossary(e.target.value));
    $('close-glossary').addEventListener('click', () => setGlossary(false));
    $('close-styleguide').addEventListener('click', () => setStyleGuide(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('glossary').hidden) setGlossary(false);
        if (!$('styleguide').hidden) setStyleGuide(false);
      }
    });
    $('reading').addEventListener('click', (e) => {
      const b = e.target.closest('button.try'); if (!b) return;
      const patch = JSON.parse(b.dataset.set);
      if (cur.mode === 'sampling') { SamplingLab.set(patch); return; }
      if ('tab' in patch && !Lab.state.tabs.includes(patch.tab)) delete patch.tab;
      Lab.set(patch);
    });
    window.addEventListener('hashchange', () => show(lessonFromHash(), true));
    show(lessonFromHash(), true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window);
