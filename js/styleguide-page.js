// Fills style-guide.html: colour swatches with their live values, the type scale, and the theme buttons.
(function (root) {
  'use strict';
  const $ = (id) => document.getElementById(id);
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
  function theme() {
    const set = document.documentElement.getAttribute('data-theme');
    const dark = set ? set === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    $('theme-now').textContent = '(showing the ' + (dark ? 'dark' : 'light') + ' colours)';
  }
  function colours() {
    const cs = getComputedStyle(document.documentElement);
    $('colours').innerHTML = '<tr><th>Colour</th><th>Value now</th><th>Name</th><th>What it means in the lessons</th></tr>' +
      root.TOKENS.map((t) => {
        const val = cs.getPropertyValue(t.v).trim();
        return `<tr><td><span class="sw" style="background:var(${t.v})"></span></td><td class="mono">${esc(t.v)}<br>${esc(val)}</td><td><b>${esc(t.name)}</b></td><td>${esc(t.use)}</td></tr>`;
      }).join('');
    theme();
  }
  function init() {
    const body = getComputedStyle(document.body).fontFamily;
    $('type').innerHTML = '<tr><th>Style</th><th>Size</th><th>Used for</th><th>Sample</th></tr>' +
      TYPE.map(([n, size, use, css]) => `<tr><td><b>${esc(n)}</b></td><td>${esc(size)}</td><td>${esc(use)}</td><td><span style="${css}">The offer is $4</span></td></tr>`).join('') +
      `<tr><td colspan="4" class="small">Fonts: the interface uses your computer's own sans-serif (${esc(body)}); numbers and diagrams use its monospace font; formulas use KaTeX.</td></tr>`;
    colours();
    for (const b of document.querySelectorAll('[data-theme-set]')) b.addEventListener('click', () => {
      const v = b.getAttribute('data-theme-set');
      if (v) document.documentElement.setAttribute('data-theme', v); else document.documentElement.removeAttribute('data-theme');
      colours();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window);
