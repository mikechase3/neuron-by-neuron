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
    check('Figure C number input is left-aligned with room for the spinner', getComputedStyle(q('#n-w')).textAlign === 'left' && q('#n-w').getBoundingClientRect().width >= 84, getComputedStyle(q('#n-w')).textAlign + ' ' + q('#n-w').getBoundingClientRect().width);
    check('Hints toggle starts on (boolean button)', q('#toggle-hints').getAttribute('aria-pressed') === 'true' && !document.body.classList.contains('no-hints'), q('#toggle-hints').getAttribute('aria-pressed'));
    check('Theme toggle starts on Auto and switches between dark, light, and auto', (() => {
      const darkBtn = q('#theme-seg [data-theme-set="dark"]'), lightBtn = q('#theme-seg [data-theme-set="light"]'), autoBtn = q('#theme-seg [data-theme-set="auto"]');
      const initAuto = !document.documentElement.hasAttribute('data-theme') && autoBtn.getAttribute('aria-pressed') === 'true';
      darkBtn.click();
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark' && darkBtn.getAttribute('aria-pressed') === 'true';
      lightBtn.click();
      const isLight = document.documentElement.getAttribute('data-theme') === 'light' && lightBtn.getAttribute('aria-pressed') === 'true';
      autoBtn.click();
      const backAuto = !document.documentElement.hasAttribute('data-theme') && autoBtn.getAttribute('aria-pressed') === 'true';
      return initAuto && isDark && isLight && backAuto;
    })(), document.documentElement.getAttribute('data-theme'));
    check('window.Debug is absent while debug mode is off', root.Debug === undefined, typeof root.Debug);
    q('#toggle-hints').click();
    q('#diagram text[data-term="p"]').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    check('turning Hints off hides hover callouts', q('#toggle-hints').getAttribute('aria-pressed') === 'false' && q('#callout').hidden, q('#callout').hidden);
    q('#toggle-hints').click();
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
    check('window.Debug exposes live getters/setters while debug is on', !!root.Debug && root.Debug.maxHoverStack === 3 && (() => {
      const prevW = root.Debug.w;
      root.Debug.maxHoverStack = 2;
      root.Debug.w = 1.25;
      const ok = root.Debug.maxHoverStack === 2 && Number(q('#dbg-max-stack').value) === 2 && S.w === 1.25;
      root.Debug.maxHoverStack = 3;
      root.Debug.w = prevW;
      return ok;
    })(), root.Debug && root.Debug.maxHoverStack);
    check('debug lint finds no undefined term ids in lesson 1', /defined/.test(q('#dbg').textContent) && !/UNDEFINED/.test(q('#dbg').textContent), q('#dbg').textContent);
    check('plain-text twins of the math show in debug mode', vis('#math details.plaintext'), 'hidden');
    check('the Style guide button shows only in debug mode and toggles the in-page drawer', vis('#open-styleguide') && q('#open-styleguide').tagName === 'BUTTON' && q('#open-styleguide').getAttribute('aria-pressed') === 'false', 'hidden or wrong state');
    q('#open-styleguide').click();
    check('clicking Style guide opens the in-page drawer with live colours', vis('#styleguide') && q('#open-styleguide').getAttribute('aria-pressed') === 'true' && q('#styleguide [data-sg="colours"] tr'), 'not open or empty');
    q('#open-styleguide').click();
    check('clicking Style guide again hides the drawer', !vis('#styleguide') && q('#open-styleguide').getAttribute('aria-pressed') === 'false', 'still open');
    q('#debug-toggle').click();
    check('plain-text twins are hidden when debug is off', !!q('#math details.plaintext') && !vis('#math details.plaintext'), 'visible');
    check('debug toggle turns it off again', !document.body.classList.contains('debug') && !vis('#dbg') && root.Debug === undefined, 'still on');
    check('lesson 1 math has a hoverable P(reject)', !!q('#math [data-term="preject"]'), 'missing');
    check('Figure A has a hoverable z', !!q('#diagram [data-term="z"]'), 'missing');
    location.hash = '#/2'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 2 shows the learning-rate slider with its heading', vis('#sli-eta') && [...document.querySelectorAll('.sgroup')].some((h) => !h.hidden && /hyperparameter/.test(h.textContent)), 'hidden');
    check('lesson 2 new terms include symbols eta and y', ['η', 'y'].every((c) => [...document.querySelectorAll('#newterms .sym')].some((e) => e.textContent === c)), 'missing');
    check('lesson 2 has no KaTeX parse errors', !q('.katex-error'), q('.katex-error') && q('.katex-error').textContent);
    const m5Eta = q('#math [data-term="update"] [data-term="eta"]');
    m5Eta && m5Eta.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    check('hovering eta inside M5 stacks learning rate and update rule', !q('#callout').hidden && /learning rate/.test(q('#callout').textContent) && /update rule/.test(q('#callout').textContent) && /part of/.test(q('#callout').textContent), q('#callout').textContent);
    const m5Loss = q('#math [data-term="update"] [data-term="dldw"] [data-term="loss"]');
    m5Loss && m5Loss.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    check('hovering L inside M5 stacks loss, dL/dw and update rule', !q('#callout').hidden && /loss L/.test(q('#callout').textContent) && /∂L\/∂w/.test(q('#callout').textContent) && /update rule/.test(q('#callout').textContent), q('#callout').textContent);
    const m6Loss = q('#math [data-term="update"] [data-term="dldb"] [data-term="loss"]');
    m6Loss && m6Loss.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    check('hovering L inside M6 stacks loss, dL/db and update rule', !q('#callout').hidden && /loss L/.test(q('#callout').textContent) && /∂L\/∂b/.test(q('#callout').textContent) && /update rule/.test(q('#callout').textContent), q('#callout').textContent);
    const readEta = q('#reading .katex-display [data-term="update"] [data-term="eta"]');
    readEta && readEta.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    check('hovering eta in lesson 2 reading equation stacks learning rate and update rule', !q('#callout').hidden && /learning rate/.test(q('#callout').textContent) && /update rule/.test(q('#callout').textContent), q('#callout').textContent);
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
    check('lesson 3 has no KaTeX parse errors', !q('.katex-error'), q('.katex-error') && q('.katex-error').textContent);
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
    check('the tabbed panel is named by what it shows: Table A, Figure E (Train), Listing A (Code)', (() => {
      const tag = () => q('#tabbar .figtag').textContent, seen = {}, keep = { tabs: S.tabs.slice(), tab: S.tab };
      for (const tab of ['table', 'train', 'code']) { root.Lab.set({ tabs: ['table', 'train', 'code'], tab }); seen[tab] = tag(); }
      root.Lab.set(keep);
      return seen.table === 'Table A' && seen.train === 'Figure E' && seen.code === 'Listing A';
    })(), q('#tabbar .figtag').textContent);

    // Header lesson jumper dropdown + Back/Next across all 15 lessons.
    const sel = q('#lesson-title');
    check('header lesson jumper is a dropdown with 15 lessons', sel.tagName === 'SELECT' && sel.options.length === 15 && /Lesson 1 of 15/.test(sel.options[0].textContent) && /Lesson 15 of 15/.test(sel.options[14].textContent), sel.options.length);
    q('#next').click();
    root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('Next moves from lesson 3 to lesson 4 and switches to sampling lab', location.hash === '#/4' && sel.value === '4' && q('#neuron-lab').hidden && !q('#sampling-lab').hidden, location.hash);
    q('#prev').click();
    root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('Back returns to lesson 3 and neuron lab', location.hash === '#/3' && !q('#neuron-lab').hidden && q('#sampling-lab').hidden, location.hash);

    // Lessons 4 to 15: zero KaTeX errors and sampling lab active.
    const katexFails = [];
    for (let id = 4; id <= 15; id++) {
      sel.value = String(id);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      root.dispatchEvent(new HashChangeEvent('hashchange'));
      if (q('.katex-error') || q('#neuron-lab').hidden !== true || q('#sampling-lab').hidden !== false) {
        katexFails.push('L' + id + ': ' + (q('.katex-error') ? q('.katex-error').textContent : 'wrong lab'));
      }
    }
    check('lessons 4 to 15 render sampling lab with no KaTeX parse errors', katexFails.length === 0, katexFails.join(' | '));

    // Lesson 9: side-by-side 7-word distribution in both step orders.
    location.hash = '#/9'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 9 side-by-side start: temp-last cuts 5 of 7 words (73.1% accept) and temp-first cuts 2 of 7 (48.7% accept)',
      document.querySelectorAll('#smp-fig-a [data-order-col="temp-last"] .bar-row.cut').length === 5 &&
      document.querySelectorAll('#smp-fig-a [data-order-col="temp-first"] .bar-row.cut').length === 2 &&
      q('#smp-fig-a [data-order-col="temp-last"]').textContent.includes('73.1%') &&
      q('#smp-fig-a [data-order-col="temp-first"]').textContent.includes('48.7%'),
      q('#smp-fig-a').textContent.slice(0, 140));
    click([...document.querySelectorAll('#reading button.try')].find((b) => b.textContent.includes('T = 0.5')));
    check('lesson 9 T = 0.5 preset flips survival count: temp-last keeps 3 words (4 cut) and temp-first keeps 1 word (6 cut)',
      document.querySelectorAll('#smp-fig-a [data-order-col="temp-last"] .bar-row.cut').length === 4 &&
      document.querySelectorAll('#smp-fig-a [data-order-col="temp-first"] .bar-row.cut').length === 6,
      q('#smp-fig-a').textContent.slice(0, 140));
    click([...document.querySelectorAll('#reading button.try')].find((b) => b.textContent.includes('min-p = 0.16')));
    check('lesson 9 min-p 0.16 preset (top-p off): min-p alone leaves 1 word temp-last and 5 words temp-first',
      document.querySelectorAll('#smp-fig-a [data-order-col="temp-last"] .bar-row.cut').length === 6 &&
      document.querySelectorAll('#smp-fig-a [data-order-col="temp-first"] .bar-row.cut').length === 2,
      q('#smp-fig-a').textContent.slice(0, 140));

    // Lesson 10: repeat_last_n window strip.
    location.hash = '#/10'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 10 highlights 6 tokens in repeat_last_n window', document.querySelectorAll('#smp-fig-a .tok.in').length === 6, document.querySelectorAll('#smp-fig-a .tok.in').length);

    // Lesson 11: repeat_penalty sensitivity flips with shift switch.
    location.hash = '#/11'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 11 +4 shift shows 31.4 pts sensitivity', q('#smp-fig-a').textContent.includes('31.4 pts'), q('#smp-fig-a').textContent);
    click(q('[data-sw-key="shift"][data-sw-val="0"]'));
    check('lesson 11 no-shift switch raises sensitivity to 48.7 pts', q('#smp-fig-a').textContent.includes('48.7 pts'), q('#smp-fig-a').textContent);

    // Lessons 13 to 15 worked widgets.
    location.hash = '#/13'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 13 shows 20.0% worked rate and 26.7 pts masked sensitivity', q('#smp-fig-a').textContent.includes('20.0%') && q('#smp-fig-a').textContent.includes('26.7 pts'), q('#smp-fig-a').textContent);
    location.hash = '#/14'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 14 shows silent-ignore warning at start', q('#smp-fig-a').textContent.includes('Warning:'), q('#smp-fig-a').textContent);
    location.hash = '#/15'; root.dispatchEvent(new HashChangeEvent('hashchange'));
    check('lesson 15 shows 66.7% odds ratio result and summary table', q('#smp-fig-a').textContent.includes('66.7%') && q('#reading').textContent.includes('Putting it together'), q('#smp-fig-a').textContent);
  } catch (e) { out.push('FAIL exception: ' + e.message); }
  const pre = document.createElement('pre'); pre.id = 'selftest';
  pre.textContent = out.join('\n') + '\n' + (out.some((l) => l.startsWith('FAIL')) ? 'SELFTEST FAILED' : 'SELFTEST PASSED');
  document.body.appendChild(pre);
})(window);
