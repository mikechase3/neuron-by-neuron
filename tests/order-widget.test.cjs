// Checks Lesson 9's side-by-side order widget in js/sampling-lab.js and js/render.js (no browser needed).
// Run: node tests/order-widget.test.cjs   (exit 1 on any failure)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let fails = 0;
function check(name, ok, got) {
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' (got ' + got + ')'}`);
}

const byId = new Map();
function makeEl(id) {
  let html = '';
  const listeners = {};
  const el = {
    id,
    value: '',
    hidden: false,
    dataset: {},
    addEventListener(type, fn) {
      (listeners[type] = listeners[type] || []).push(fn);
    },
    dispatch(type, targetOverride) {
      for (const fn of listeners[type] || []) {
        fn({ target: targetOverride || el });
      }
    },
    closest() { return null; },
    get innerHTML() { return html; },
    set innerHTML(v) {
      html = String(v);
      for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
        if (!byId.has(m[1])) byId.set(m[1], makeEl(m[1]));
      }
    },
  };
  return el;
}

byId.set('sampling-lab', makeEl('sampling-lab'));
const sandbox = {
  document: {
    activeElement: null,
    getElementById(id) {
      if (!byId.has(id)) byId.set(id, makeEl(id));
      return byId.get(id);
    },
  },
  Math,
  Number,
  Object,
  Array,
  Set,
  String,
  Boolean,
  JSON,
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);

for (const rel of ['../js/sampling.js', '../js/glossary.js', '../js/lessons.js', '../js/render.js', '../js/sampling-lab.js']) {
  const full = path.join(__dirname, rel);
  vm.runInContext(fs.readFileSync(full, 'utf8'), sandbox, { filename: rel });
}

const l9 = sandbox.LESSONS.find((l) => l.id === 9);
sandbox.SamplingLab.init();
sandbox.SamplingLab.set(Object.assign({
  widget: l9.widget,
  sliders: l9.sliders.slice(),
  switches: (l9.switches || []).slice(),
}, l9.start), true);

check('only T, topP, and minP sliders are shown in Lesson 9',
  !byId.get('smp-sli-T').hidden &&
  !byId.get('smp-sli-topP').hidden &&
  !byId.get('smp-sli-minP').hidden &&
  byId.get('smp-sli-x').hidden &&
  byId.get('smp-sli-topK').hidden,
  'wrong slider visibility');

function splitColumns(figHtml) {
  const lastIdx = figHtml.indexOf('data-order-col="temp-last"');
  const firstIdx = figHtml.indexOf('data-order-col="temp-first"');
  const sumIdx = figHtml.indexOf('<div class="sumstrip">');
  return {
    lastHtml: figHtml.slice(lastIdx, firstIdx),
    firstHtml: figHtml.slice(firstIdx, sumIdx),
    sumHtml: figHtml.slice(sumIdx),
  };
}

const startCols = splitColumns(byId.get('smp-fig-a').innerHTML);
check('side-by-side Figure A renders both temp-last and temp-first columns',
  startCols.lastHtml.includes('data-order-col="temp-last"') &&
  startCols.firstHtml.includes('data-order-col="temp-first"'),
  'columns missing');
check('start temp-last column shows 2 of 7 kept, 5 cut rows, and 73.1% accept',
  startCols.lastHtml.includes('<b>2</b> of 7 kept') &&
  (startCols.lastHtml.match(/bar-row cut/g) || []).length === 5 &&
  startCols.lastHtml.includes('73.1%'),
  startCols.lastHtml.slice(0, 160));
check('start temp-first column shows 5 of 7 kept, 2 cut rows, and 48.7% accept',
  startCols.firstHtml.includes('<b>5</b> of 7 kept') &&
  (startCols.firstHtml.match(/bar-row cut/g) || []).length === 2 &&
  startCols.firstHtml.includes('48.7%'),
  startCols.firstHtml.slice(0, 160));
check('start Figure A highlights the 3 differing words (maybe, depends, well)',
  (startCols.lastHtml.match(/bar-row(?: cut)? diff/g) || []).length === 3 &&
  startCols.sumHtml.includes('maybe, depends, well'),
  startCols.sumHtml);
check('Figure C shows pre-filter shares and marks 3 rows as temp-first only',
  !byId.get('smp-fig-c').hidden &&
  (byId.get('smp-fig-c').innerHTML.match(/<td>temp-first only<\/td>/g) || []).length === 3,
  byId.get('smp-fig-c').innerHTML.slice(0, 160));

// Move sliders to cooling regime: T = 0.5, topP = 0.90, minP = 0.06.
byId.get('smp-r-T').value = '0.5';
byId.get('smp-r-T').dispatch('input');
byId.get('smp-r-topP').value = '0.9';
byId.get('smp-r-topP').dispatch('input');
byId.get('smp-r-minP').value = '0.06';
byId.get('smp-r-minP').dispatch('input');

const coolCols = splitColumns(byId.get('smp-fig-a').innerHTML);
check('moving sliders to T=0.5, topP=0.90, minP=0.06 flips survival: 3 kept in temp-last vs 1 kept in temp-first',
  coolCols.lastHtml.includes('<b>3</b> of 7 kept') &&
  coolCols.firstHtml.includes('<b>1</b> of 7 kept') &&
  coolCols.sumHtml.includes('reject, maybe') &&
  (byId.get('smp-fig-c').innerHTML.match(/<td>temp-last only<\/td>/g) || []).length === 2,
  coolCols.sumHtml);

// min-p alone decides at T=2, topP=1 (off), minP=0.16: temp-last keeps 1 word, temp-first keeps 5. The other presets are
// decided by top-p, so without this check a broken min-p would pass.
sandbox.SamplingLab.set({ T: 2, topP: 1, minP: 0.16 });
const minpCols = splitColumns(byId.get('smp-fig-a').innerHTML);
check('with top-p off, min-p 0.16 at T=2 keeps 1 word temp-last and 5 words temp-first',
  minpCols.lastHtml.includes('<b>1</b> of 7 kept') && minpCols.firstHtml.includes('<b>5</b> of 7 kept'),
  minpCols.sumHtml);

// Render Lesson 9 reading markup and verify every [[set:...]] button applies cleanly.
const renderedReading = sandbox.R.markup(l9.reading, sandbox.GLOSSARY, l9.newTerms);
const tryButtons = [...renderedReading.matchAll(/data-set='([^']+)'/g)].map((m) => m[1].replace(/&#39;/g, "'"));
check('Lesson 9 reading renders 4 interactive try buttons', tryButtons.length === 4, tryButtons.length);
for (const rawJson of tryButtons) {
  const patch = JSON.parse(rawJson);
  sandbox.SamplingLab.set(patch);
}
const endCols = splitColumns(byId.get('smp-fig-a').innerHTML);
check('final try button (T=1.0) shows identical survival in both columns',
  endCols.sumHtml.includes('same 2 of 7 words'),
  endCols.sumHtml);

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
