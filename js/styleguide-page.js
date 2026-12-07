// Fills the style guide (either standalone style-guide.html or the in-page drawer):
// colour swatches with their live values, the type scale, and the theme buttons.
(function (root) {
  'use strict';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TYPE = [
    ['Page text', '14px', 'The interface: buttons, labels, tables.', 'font-size:14px'],
    ['Reading text', '15px', 'The lesson you read.', 'font-size:15px'],
    ['Lesson title', '19px, bold', 'Top of the reading column.', 'font-size:19px;font-weight:700'],
    ['Section heading', '16px, interface blue', 'Each section of a lesson.', 'font-size:16px;font-weight:700;color:var(--acc)'],
    ['Figure label', '12px, capitals, blue', 'Figure A, Table A, Listing A.', 'font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--acc)'],
    ['Small print', '12px, quiet grey', 'Hints, names under symbols.', 'font-size:12px;color:var(--mut)'],
    ['Diagram formula', '15px, mono, bold', 'z = w·x + b: the thing to remember.', 'font:700 15px ui-monospace,Menlo,monospace'],
    ['Diagram working', '12 to 13px, mono, grey', 'The numbers put in.', 'font:12px ui-monospace,Menlo,monospace;color:var(--mut)'],
    ['Numbers in tables', '13px, mono, right-aligned', 'So the decimal points line up.', 'font:13px ui-monospace,Menlo,monospace'],
  ];
  function render(scope) {
    const q = (sel) => scope.querySelector(sel);
    const coloursEl = q('[data-sg="colours"]') || q('#colours');
    const typeEl = q('[data-sg="type"]') || q('#type');
    const themeNowEl = q('[data-sg="theme-now"]') || q('#theme-now');
    if (!coloursEl || !typeEl) return;

    function updateTheme() {
      const set = document.documentElement.getAttribute('data-theme');
      const dark = set ? set === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      if (themeNowEl) themeNowEl.textContent = '(showing the ' + (dark ? 'dark' : 'light') + ' colours)';
    }
    function updateColours() {
      const cs = getComputedStyle(document.documentElement);
      coloursEl.innerHTML = '<tr><th>Colour</th><th>Value now</th><th>Name</th><th>What it means in the lessons</th></tr>' +
        root.TOKENS.map((t) => {
          const val = cs.getPropertyValue(t.v).trim();
          return `<tr><td><span class="sw" style="background:var(${t.v})"></span></td><td class="mono">${esc(t.v)}<br>${esc(val)}</td><td><b>${esc(t.name)}</b></td><td>${esc(t.use)}</td></tr>`;
        }).join('');
      updateTheme();
    }
    const body = getComputedStyle(document.body).fontFamily;
    typeEl.innerHTML = '<tr><th>Style</th><th>Size</th><th>Used for</th><th>Sample</th></tr>' +
      TYPE.map(([n, size, use, css]) => `<tr><td><b>${esc(n)}</b></td><td>${esc(size)}</td><td>${esc(use)}</td><td><span style="${css}">The offer is $4</span></td></tr>`).join('') +
      `<tr><td colspan="4" class="small">Fonts: the interface uses your computer's own sans-serif (${esc(body)}); numbers and diagrams use its monospace font; formulas use KaTeX.</td></tr>`;
    updateColours();
    if (!scope.dataset.sgBound) {
      scope.dataset.sgBound = '1';
      for (const b of scope.querySelectorAll('[data-theme-set]')) b.addEventListener('click', () => {
        const v = b.getAttribute('data-theme-set') || 'auto';
        if (root.AppTheme) root.AppTheme.set(v, true);
        else {
          if (v === 'light' || v === 'dark') document.documentElement.setAttribute('data-theme', v);
          else document.documentElement.removeAttribute('data-theme');
          updateColours();
        }
      });
    }
  }
  root.StyleGuide = { render };
  function autoInit() {
    if (document.body.classList.contains('doc')) render(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoInit); else autoInit();
})(window);
