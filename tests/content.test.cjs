// Checks the lesson and glossary DATA (no browser): every term id a lesson uses is defined, symbols are
// complete, each lesson names real sliders, and the lesson-1 lists are what the reading promises.
// Run: node tests/content.test.cjs
'use strict';
const { LESSONS } = require('../js/lessons.js');
const { GLOSSARY } = require('../js/glossary.js');
let fails = 0;
const check = (name, ok, got) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' (got ' + got + ')'}`); };
const SLIDER_KEYS = ['w', 'b', 'x', 'eta', 'T', 'topK', 'topP', 'minP', 'repeatLastN', 'repeatPenalty', 'presPenalty', 'freqPenalty', 'unr1', 'unr5', 'baseP', 'oddsRatio'];

for (const L of LESSONS) {
  const used = new Set([...L.reading.matchAll(/\{\{(\w+)/g)].map((m) => m[1]));
  for (const t of L.reading.matchAll(/\\T\{(\w+)\}/g)) used.add(t[1]);
  for (const m of L.math) for (const t of m.tex.matchAll(/\\T\{(\w+)\}/g)) used.add(t[1]);
  for (const id of L.newTerms) used.add(id);
  const missing = [...used].filter((id) => !GLOSSARY[id]);
  check(`lesson ${L.id}: every term id it uses is in the glossary`, missing.length === 0, missing.join(','));
  const inMath = [...L.reading.matchAll(/\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g)].map((m) => m[1] || m[2]).filter((t) => /&(gt|lt|amp|quot);/.test(t));
  check(`lesson ${L.id}: no HTML entities inside math (KaTeX shows them as red text)`, inMath.length === 0, inMath.join(' | '));
  check(`lesson ${L.id}: sliders are real`, Array.isArray(L.sliders) && L.sliders.length > 0 && L.sliders.every((k) => SLIDER_KEYS.includes(k)), L.sliders);
  check(`lesson ${L.id}: every new term is introduced in this lesson`, L.newTerms.every((id) => GLOSSARY[id] && GLOSSARY[id].lesson === L.id), L.newTerms.filter((id) => !GLOSSARY[id] || GLOSSARY[id].lesson !== L.id).join(','));
  check(`lesson ${L.id}: every math row has a title above the equation`, L.math.every((m) => !!m.title), L.math.filter((m) => !m.title).map((m) => m.text).join(' | '));
  check(`lesson ${L.id}: rules rows have a title, a note and a branch (algebra or calculus)`, L.math.filter((m) => m.group === 'rules').every((m) => m.title && m.note && ['algebra', 'calculus'].includes(m.branch)), 'incomplete');
  check(`lesson ${L.id}: no old group name left`, !L.math.some((m) => m.group === 'algebra'), 'old name');
}
const syms = Object.entries(GLOSSARY).filter(([, g]) => g.kind === 'symbol');
check('every symbol has sym and name', syms.every(([, g]) => g.sym && g.name), syms.filter(([, g]) => !g.sym || !g.name).map(([id]) => id).join(','));
const l1 = LESSONS[0];
check('lesson 1 does not show the learning-rate slider', !l1.sliders.includes('eta'), l1.sliders);
check('lesson 2 introduces the learning-rate slider', LESSONS[1].sliders.includes('eta'), LESSONS[1].sliders);
check('lesson 1 symbols are x, w, b, z, p', ['x', 'w', 'b', 'z', 'p'].every((id) => l1.newTerms.includes(id) && GLOSSARY[id].kind === 'symbol'), 'missing');
check('lesson 1 never mentions eta, gradient or backpropagation as a new term', !l1.newTerms.some((id) => ['eta', 'gradient', 'backprop', 'chain'].includes(id)), 'present');
check('lesson 2 defines gradient symbols dldw, dldb, dldz', ['dldw', 'dldb', 'dldz'].every((id) => LESSONS[1].newTerms.includes(id) && GLOSSARY[id] && GLOSSARY[id].kind === 'symbol'), 'missing');
const m6 = LESSONS[1].math.find((m) => m.title === 'Update rule (bias)');
check('lesson 2 M6 (update rule bias) tags update, b, eta, dldb and loss', !!m6 && ['update', 'b', 'eta', 'dldb', 'loss'].every((id) => m6.tex.includes(`\\T{${id}}{`)), m6 && m6.tex);
const l9 = LESSONS.find((l) => l.id === 9);
check('lesson 9 uses side-by-side order widget with T, topP and minP sliders',
  !!l9 && l9.widget === 'order' && ['T', 'topP', 'minP'].every((k) => l9.sliders.includes(k)),
  l9 && JSON.stringify({ widget: l9.widget, sliders: l9.sliders }));
check('lesson 9 cites full llama.cpp default sampler chain from common_params_sampling::samplers',
  !!l9 && l9.reading.includes('penalties -> dry -> top_n_sigma -> top_k -> typical_p -> top_p -> min_p -> xtc -> temperature') &&
  l9.reading.includes('common_params_sampling::samplers'),
  'citation missing');
check('lesson 9 states the verified Ollama order with its source, and still marks what is unchecked',
  !!l9 && l9.reading.includes('top_k -> temperature -> softmax -> top_p -> min_p') &&
  l9.reading.includes('sample/samplers.go') && (l9.reading.match(/not yet checked: look at/g) || []).length >= 2,
  'Ollama order, its source, or the remaining placeholders are missing');
check('lesson 9 has no en-dashes, em-dashes, or emojis',
  !!l9 && !/[\u2013\u2014]|&[nm]dash;|\p{Extended_Pictographic}/u.test(l9.reading + JSON.stringify(l9.math)),
  'forbidden character found');
// The style guide lists every colour the stylesheet defines (so it cannot go stale).
const fs = require('fs');
const { TOKENS } = require('../js/styleguide.js');
const css = fs.readFileSync(__dirname + '/../css/style.css', 'utf8');
// Every colour variable in every theme block (light, the dark media query, the forced dark): hyphens allowed.
const blockRe = /(:root[^{]*)\{([^}]*)\}/g;
const blocks = [...css.matchAll(blockRe)].map((m) => ({ sel: m[1].trim(), vars: Object.fromEntries([...m[2].matchAll(/(--[a-z0-9-]+):\s*([^;]+?)\s*(?:;|$)/g)].map((v) => [v[1], v[2]])) }));
const defined = [...new Set(blocks.flatMap((b) => Object.keys(b.vars)))];
check('three theme blocks found (light, dark by system, dark chosen)', blocks.length === 3, blocks.map((b) => b.sel).join(' | '));
check('every theme block defines the same colour variables', blocks.every((b) => Object.keys(b.vars).sort().join() === defined.slice().sort().join()), blocks.map((b) => Object.keys(b.vars).length).join(','));
check('the two dark blocks have identical values (they are duplicated in the stylesheet)', JSON.stringify(blocks[1].vars) === JSON.stringify(blocks[2].vars), 'dark blocks differ');
check('no hard-coded colour outside the theme blocks', !/#[0-9a-fA-F]{3,8}\b/.test(css.replace(blockRe, '')), (css.replace(blockRe, '').match(/#[0-9a-fA-F]{3,8}\b/g) || []).join(','));
const listed = TOKENS.map((t) => t.v);
check('style guide lists every colour variable in the stylesheet', defined.every((v) => listed.includes(v)), defined.filter((v) => !listed.includes(v)).join(','));
check('style guide lists no colour the stylesheet lacks', listed.every((v) => defined.includes(v)), listed.filter((v) => !defined.includes(v)).join(','));
check('every colour in the guide says what it means', TOKENS.every((t) => t.name && t.use), 'missing');
console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
