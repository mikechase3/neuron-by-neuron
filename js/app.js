// Lesson pages (#/1, #/2 ...), the reading and math columns, hover definitions, the glossary drawer.
(function (root) {
  'use strict';
  const { LESSONS, GLOSSARY, Lab, R } = root;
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
    for (const m of lesson.math) for (const t of m.tex.matchAll(/\\T\{(\w+)\}/g)) used.add(t[1]);
    for (const id of lesson.newTerms) used.add(id);
    const missing = [...used].filter((id) => !GLOSSARY[id]);
    return missing.length ? `UNDEFINED TERM IDS: ${missing.join(', ')}` : `all ${used.size} term ids used here are defined`;
  }

  function show(lesson, resetLab) {
    cur = lesson;
    const i = LESSONS.indexOf(lesson);
    $('lesson-title').textContent = `Lesson ${lesson.id} of ${LESSONS.length}: ${lesson.title}`;
    document.title = `Lesson ${lesson.id}: ${lesson.title}`;
    $('prev').disabled = i === 0;
    $('next').disabled = i === LESSONS.length - 1;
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
    Lab.state.tabs = cur.tabs.slice();
    Lab.state.sliders = cur.sliders.slice();
    Lab.set({ w: s.w, b: s.b, x: s.x, act: s.act, eta: s.eta, tab: s.tab }, false, true);
  }

  // ---------- hover callouts ----------
  function bindCallout() {
    const pop = $('callout');
    document.addEventListener('mouseover', (e) => {
      const el = e.target.closest && e.target.closest('[data-term]');
      const tipEl = e.target.closest && e.target.closest('[data-tip]');
      const g = el ? GLOSSARY[el.getAttribute('data-term')] : null;
      if (!g && !tipEl) { pop.hidden = true; return; }
      let html = '';
      if (g) {
        const where = g.lesson === cur.id ? 'new in this lesson' : g.lesson > 8 ? 'parked for a later lesson' : `from lesson ${g.lesson}`;
        html += `<b>${R.esc(g.label)}</b><div>${R.esc(g.def)}</div><div class="src">${where}</div>` +
          `<div class="dbg src">term id: ${R.esc(el.getAttribute('data-term'))}</div>`;
      }
      // data-tip: the arithmetic with the numbers on screen right now
      if (tipEl) html += `<div class="tip${g ? ' sep' : ''}"><span class="src">with these numbers</span><div class="mono">${R.esc(tipEl.getAttribute('data-tip'))}</div></div>`;
      pop.innerHTML = html;
      pop.hidden = false;
      const r = (el || tipEl).getBoundingClientRect();
      let left = Math.min(window.innerWidth - 380, Math.max(8, r.left));
      let top = r.bottom + 8;
      if (top + pop.offsetHeight > window.innerHeight - 8) top = r.top - pop.offsetHeight - 8;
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
      `<h3>${Number(n) > 8 ? 'Parked for later' : 'Lesson ' + n}</h3>` + termLists(byLesson[n], false)).join('');
    $('glossary-body').innerHTML = html || `<p class="nomatch">Nothing matches "${R.esc(query)}".</p>`;
  }

  // ---------- debug mode (author view; the page is for students without it) ----------
  const DEBUG_KEY = 'one-neuron-debug';
  let debugSaved = true;
  function debugReadout() {
    const S = Lab.state;
    $('dbg').innerHTML = `<b>debug</b> · lesson ${cur.id} · w=${S.w} b=${S.b} x=${S.x} η=${S.eta} act=${S.act} tab=${S.tab} · steps=${S.steps} epochs=${S.epochs}<br>` +
      `${R.esc(lint(cur))}${debugSaved ? '' : ' · (could not save this setting: localStorage is blocked)'}<br>` +
      `handles: Figures A-D, Table A / Figure E / Listing A (the tabbed panel), in the lab, R1.. reading sections, M1.. math rows`;
  }
  function setDebug(on, save) {
    document.body.classList.toggle('debug', on);
    $('debug-toggle').checked = on;
    if (save) {
      try { localStorage.setItem(DEBUG_KEY, on ? '1' : '0'); debugSaved = true; }
      catch (e) { debugSaved = false; console.warn('one-neuron: could not save the debug setting:', e.message); }
    }
    debugReadout();
  }

  function init() {
    Lab.init();
    bindCallout();
    glossary();
    let was = '0';
    try { was = localStorage.getItem(DEBUG_KEY) || '0'; }
    catch (e) { debugSaved = false; console.warn('one-neuron: could not read the debug setting:', e.message); }
    setDebug(was === '1', false);
    $('debug-toggle').addEventListener('change', (e) => setDebug(e.target.checked, true));
    Lab.onRender(debugReadout);
    $('open-glossary-2').addEventListener('click', (e) => { e.preventDefault(); openGlossary(true); });
    $('prev').addEventListener('click', () => { const i = LESSONS.indexOf(cur); if (i > 0) location.hash = '#/' + LESSONS[i - 1].id; });
    $('next').addEventListener('click', () => { const i = LESSONS.indexOf(cur); if (i < LESSONS.length - 1) location.hash = '#/' + LESSONS[i + 1].id; });
    $('reset-lesson').addEventListener('click', resetToStart);
    const openGlossary = (on) => { $('glossary').hidden = !on; if (on) $('glossary-search').focus(); };
    $('open-glossary').addEventListener('click', () => openGlossary($('glossary').hidden));
    $('open-styleguide').addEventListener('click', () => { location.href = 'style-guide.html'; });
    $('glossary-search').addEventListener('input', (e) => glossary(e.target.value));
    $('close-glossary').addEventListener('click', () => { $('glossary').hidden = true; });
    $('reading').addEventListener('click', (e) => {
      const b = e.target.closest('button.try'); if (!b) return;
      const patch = JSON.parse(b.dataset.set);
      if ('tab' in patch && !Lab.state.tabs.includes(patch.tab)) delete patch.tab;
      Lab.set(patch);
    });
    window.addEventListener('hashchange', () => show(lessonFromHash(), true));
    show(lessonFromHash(), true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window);
