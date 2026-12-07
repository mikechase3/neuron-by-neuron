// Self-test of the page, run only when the address ends in "selftest" (e.g. index.html#/1/selftest).
// It drives the real buttons and writes PASS/FAIL lines into <pre id="selftest">, so a headless
// browser can check the page:  brave-browser --headless=new --dump-dom "file://.../index.html#/1/selftest"
(function (root) {
  'use strict';
  if (!/selftest/.test(location.hash)) return;
  const out = [], near = (a, b, t = 0.0015) => Math.abs(a - b) <= t;
  const check = (name, ok, got) => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' (got ' + got + ')'}`);
  const q = (sel) => document.querySelector(sel);
  const click = (el) => el && el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  const S = root.Lab.state;
  try {
    const vis = (sel) => { const el = q(sel); return !!el && !el.hidden && getComputedStyle(el).display !== 'none'; };
    check('lesson 1 hides the learning-rate slider', !vis('#sli-eta') && vis('#sli-w') && vis('#sli-b') && vis('#sli-x'), 'eta visible');
    check('lesson 1 has no stray group heading for it', ![...document.querySelectorAll('.sgroup')].some((h) => !h.hidden && /hyperparameter/.test(h.textContent)), 'heading shown');
    check('Figures A to D and the Table A panel are all titled', ['Figure A', 'Figure B', 'Figure C', 'Figure D', 'Table A'].every((L) => [...document.querySelectorAll('.figtag')].some((t) => t.textContent === L)) && ![...document.querySelectorAll('.figtag')].some((t) => /Figure E/.test(t.textContent)), [...document.querySelectorAll('.figtag')].map((t) => t.textContent));
    check('Figure A: the formula is bold and the working is grey, with no interface blue', q('#diagram text.fm[data-term="z"]') && q('#diagram text.val') && !/var\(--acc\)/.test(q('#diagram').innerHTML) && getComputedStyle(q('#diagram text.fm[data-term="z"]')).fontWeight >= 600 && getComputedStyle(q('#diagram text.val')).fill !== getComputedStyle(q('#diagram text.fm')).fill, 'hierarchy missing');
    check('sliders have an explicit accent colour (not the browser default)', getComputedStyle(q('#r-w')).accentColor !== 'auto', getComputedStyle(q('#r-w')).accentColor);
    q('#diagram rect[pointer-events="all"]').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    check('hovering the empty middle of the output box also shows the numbers', !q('#callout').hidden && /σ\(−1\.50\)/.test(q('#callout').textContent), q('#callout').textContent);
    check('new terms: symbols listed apart, alphabetical (b p w x z)', [...document.querySelectorAll('#newterms dl:first-of-type .sym')].map((e) => e.textContent).join(' ') === 'b p w x z', [...document.querySelectorAll('#newterms dl:first-of-type .sym')].map((e) => e.textContent).join(' '));
    const words = [...document.querySelectorAll('#newterms dl:nth-of-type(2) dt')].map((e) => e.textContent.trim().toLowerCase());
    check('new terms: the word list is A to Z', words.length > 5 && words.every((w, i) => !i || words[i - 1].localeCompare(w, 'en') <= 0), words.join(' | '));
    check('Figure D legend names the decision boundary and the decision threshold', /decision boundary/.test(q('#curve-key').textContent) && /decision threshold/.test(q('#curve-key').textContent), q('#curve-key').textContent);
    check('Figure D plot says decision boundary, not 50/50 point, and has no threshold text on it', /decision boundary/.test(q('#curve').textContent) && !/50\/50/.test(q('#curve').textContent) && !/decision threshold/.test(q('#curve').textContent), q('#curve').textContent);
    check('Figure D marks the 11 whole-dollar offers', document.querySelectorAll('#curve circle.pt').length === 11, document.querySelectorAll('#curve circle.pt').length);
    const dg = q('#diagram').textContent;
    check('Figure A: z box has the symbols, then the numbers put in, then the answer', /z = w·x \+ b/.test(dg) && /= 0\.50 · 1 \+ \(−2\.00\)/.test(dg) && /= −1\.50/.test(dg), dg);
    check('Figure A: b has its own arrow under the box (3 arrows) and w sits on the input arrow', q('#diagram').querySelectorAll('line[marker-end]').length === 3 && /w = 0\.50/.test(dg) && /b = −2\.00/.test(dg), q('#diagram').querySelectorAll('line[marker-end]').length);
    check('Figure A prints no activation math in the output box', !/e\^|1 \/ \(/.test(dg), dg);
    const tipEl = q('#diagram text[data-term="p"]');
    tipEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    check('hovering the output shows the definition and the numbers (σ(−1.50) = … = 0.18)', !q('#callout').hidden && /σ\(−1\.50\)/.test(q('#callout').textContent) && /0\.18/.test(q('#callout').textContent) && /P\(accept\)/.test(q('#callout').textContent), q('#callout').textContent);
    check('Figure C keeps just the verdict line (no formulas, no heading)', !q('#arith .katex') && /reject/.test(q('#arith').textContent) && ![...document.querySelectorAll('#fig-c .sgroup')].some((h) => /Computed/.test(h.textContent)), q('#arith').innerHTML.slice(0, 80));
    q('#open-glossary').click();
    const gs = q('#glossary-search'); gs.value = '50/50'; gs.dispatchEvent(new Event('input', { bubbles: true }));
    check('glossary search: "50/50" finds decision boundary', /decision boundary/.test(q('#glossary-body').textContent), q('#glossary-body').textContent.slice(0, 60));
    gs.value = 'zzzz'; gs.dispatchEvent(new Event('input', { bubbles: true }));
    check('glossary search: nonsense finds nothing and says so', /Nothing matches/.test(q('#glossary-body').textContent), q('#glossary-body').textContent.slice(0, 60));
    gs.value = 'η'; gs.dispatchEvent(new Event('input', { bubbles: true }));
    check('glossary search: a symbol finds its entry', /learning rate/.test(q('#glossary-body').textContent), q('#glossary-body').textContent.slice(0, 60));
    gs.value = ''; gs.dispatchEvent(new Event('input', { bubbles: true }));
    check('glossary search: clearing it lists everything again', q('#glossary-body').querySelectorAll('dt').length > 40, q('#glossary-body').querySelectorAll('dt').length);
    q('#close-glossary').click();
    check('the output curve has its own colour (not the interface blue)', /--out/.test(q('#curve path[stroke-width="2.5"]').getAttribute('stroke')) && getComputedStyle(document.documentElement).getPropertyValue('--out').trim() !== getComputedStyle(document.documentElement).getPropertyValue('--acc').trim(), q('#curve path[stroke-width="2.5"]').getAttribute('stroke'));
    check('R4 try-these is a numbered list of two', document.querySelectorAll('#reading ol.steps').length >= 1 && [...document.querySelectorAll('#reading ol.steps')].some((o) => o.children.length === 2 && /no bias/.test(o.textContent) && /no weight/.test(o.textContent)), 'missing');
    check('rules sit in a collapsed box titled "Math rules used here", each tagged algebra', !!q('details.rules') && !q('details.rules').open && /Math rules used here \(2\)/.test(q('details.rules summary').textContent) && q('details.rules').textContent.includes('Negative exponent') && q('details.rules .branch.algebra'), 'missing or open');
    check('rules are not in the main math list', ![...document.querySelectorAll('#math > .mathrow')].some((r) => /Negative exponent/.test(r.textContent)), 'in main list');
    check('debug mode is off by default', !document.body.classList.contains('debug') && !vis('#dbg'), 'on' && !vis('#open-styleguide'), 'on');
    q('#debug-toggle').click();
    check('debug toggle shows the readout and R/M handles', document.body.classList.contains('debug') && vis('#dbg') && /lesson 1/.test(q('#dbg').textContent), q('#dbg').textContent.slice(0, 80));
    check('debug lint finds no undefined term ids in lesson 1', /defined/.test(q('#dbg').textContent) && !/UNDEFINED/.test(q('#dbg').textContent), q('#dbg').textContent);
    check('plain-text twins of the math show in debug mode', vis('#math details.plaintext'), 'hidden');
    check('the Style guide button shows only in debug mode and opens style-guide.html', vis('#open-styleguide') && q('#open-styleguide').tagName === 'BUTTON', 'hidden or not a button');
    q('#debug-toggle').click();
    check('plain-text twins are hidden when debug is off', !!q('#math details.plaintext') && !vis('#math details.plaintext'), 'visible');
    check('debug toggle turns it off again', !document.body.classList.contains('debug') && !vis('#dbg'), 'still on');
    check('lesson 1 math has a hoverable P(reject)', !!q('#math [data-term="preject"]'), 'missing');
    check('Figure A has a hoverable z', !!q('#diagram [data-term="z"]'), 'missing');
    location.hash = '#/2'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 2 shows the learning-rate slider with its heading', vis('#sli-eta') && [...document.querySelectorAll('.sgroup')].some((h) => !h.hidden && /hyperparameter/.test(h.textContent)), 'hidden');
    check('lesson 2 new terms include symbols eta and y', ['η', 'y'].every((c) => [...document.querySelectorAll('#newterms .sym')].some((e) => e.textContent === c)), 'missing');
    check('lesson 2 starts at w = 0.1, b = 0, x = 8', S.w === 0.1 && S.b === 0 && S.x === 8, [S.w, S.b, S.x]);
    click(q('[data-train="step"]'));
    check('one step on $8 gives w = 0.348', near(S.w, 0.348), S.w);
    check('one step on $8 gives b = 0.031', near(S.b, 0.031), S.b);
    check('step math is rendered', !!q('#tab-train .lastmath .katex'), 'no katex');
    click([...document.querySelectorAll('button.try')].find((b) => b.textContent.includes('$2')));
    click(q('[data-train="step"]'));
    check('then a step on $2 gives w = 0.213', near(S.w, 0.213), S.w);
    check('and b = -0.036', near(S.b, -0.036), S.b);
    click(q('[data-act="relu"]'));
    check('clicking the ReLU tile sets the dropdown', q('#act').value === 'relu', q('#act').value);
    check('training is disabled for ReLU', q('[data-train="step"]').disabled === true, 'enabled');
    click(q('[data-act="sigmoid"]'));

    location.hash = '#/3'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 3 opens on the Code tab', S.tab === 'code' && !!q('#code-lines'), S.tab);
    for (let i = 0; i < 10; i++) click(q('[data-run="line"]'));  // line 1, then lines 2..10 for offer $0
    for (let i = 0; i < 4; i++) click(q('[data-run="line"]'));   // lines 2..5 for offer $1, next line 6
    const cur = q('#code-lines .ln.cur .no');
    check('14 line steps land on line 6, offer $1', cur && cur.textContent === '6' && q('#code-vars').textContent.includes('$1'), cur && cur.textContent);
    const st1 = Neuron.step(Neuron.step(0.1, 0, 0, 0.1).wNew, Neuron.step(0.1, 0, 0, 0.1).bNew, 1, 0.1);
    check('variables table shows p for offer $1', q('#code-vars').textContent.includes(st1.p.toFixed(3)), q('#code-vars').textContent.replace(/\s+/g, ' ').slice(0, 120));
    click(q('[data-run="line"]'));
    check('one more line computes the error', q('#code-vars').textContent.includes(R.fmt(st1.error, 3)), R.fmt(st1.error, 3));
    click(q('[data-run="restart"]'));
    click(q('[data-tab="code"]'));
    const sp = q('#code-speed'); sp.value = sp.max; sp.dispatchEvent(new Event('input', { bubbles: true }));
    q('#code-n').value = 100;
    // start the 100 epochs from lesson start
    click(q('#reset-lesson'));
    q('#code-n').value = 100;
    const sp2 = q('#code-speed'); sp2.value = sp2.max; sp2.dispatchEvent(new Event('input', { bubbles: true }));
    click(q('[data-run="n"]'));
    check('instant run of 100 epochs: epochs = 100', S.epochs === 100, S.epochs);
    check('instant run of 100 epochs: w = 1.423', near(S.w, 1.423), S.w);
    check('instant run of 100 epochs: b = -5.493', near(S.b, -5.493), S.b);
    check('loss chart drawn', !!q('#code-loss svg'), 'none');
  } catch (e) { out.push('FAIL exception: ' + e.message); }
  const pre = document.createElement('pre'); pre.id = 'selftest';
    check('the tabbed panel is named by what it shows: Table A, Figure E (Train), Listing A (Code)', (() => {
      const tag = () => q('#tabbar .figtag').textContent, seen = {}, keep = { tabs: S.tabs.slice(), tab: S.tab };
      for (const tab of ['table', 'train', 'code']) { root.Lab.set({ tabs: ['table', 'train', 'code'], tab }); seen[tab] = tag(); }
      root.Lab.set(keep);
      return seen.table === 'Table A' && seen.train === 'Figure E' && seen.code === 'Listing A';
    })(), q('#tabbar .figtag').textContent);
  pre.textContent = out.join('\n') + '\n' + (out.some((l) => l.startsWith('FAIL')) ? 'SELFTEST FAILED' : 'SELFTEST PASSED');
  document.body.appendChild(pre);
})(window);
