// Checks the sampling math in js/sampling.js against every worked number in lessons 4 to 15.
// Run: node tests/sampling.test.cjs   (exit 1 on any failure)
'use strict';
const S = require('../js/sampling.js');
const N = require('../js/neuron.js');

let failures = 0;
function near(name, got, want, tol = 0.06) {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: got ${got.toFixed(4)}, want ${want}`);
}
function check(name, ok, got) {
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' (got ' + got + ')'}`);
}

// Lesson 4: 4-word scores, 2-word softmax = sigmoid, shift invariance, greedy T=0.
const sc8 = S.baseScores(8);
check('L4 $8 base scores are [2, 0, -1, -2]', JSON.stringify(sc8) === JSON.stringify([2, 0, -1, -2]), JSON.stringify(sc8));
for (const x of [0, 1, 4, 8, 10]) {
  const z = 0.5 * x - 2;
  const p2 = S.softmax([z, 0], 1, [true, true]);
  near(`L4 2-word softmax at $${x} matches sigmoid(z)`, p2[0], N.sigmoid(z), 1e-12);
}
const unshifted = S.sampleDist(8, { T: 1, shift: 0 }).probs;
const shifted = S.sampleDist(8, { T: 1, shift: 4 }).probs;
check('L4 +4 shift changes no probability', unshifted.every((v, i) => Math.abs(v - shifted[i]) < 1e-12), JSON.stringify(shifted));
const greedy = S.sampleDist(8, { T: 0 }).probs;
check('L4 T=0 greedy picks top word accept', JSON.stringify(greedy) === JSON.stringify([1, 0, 0, 0]), JSON.stringify(greedy));

// Lesson 5: temperature at $8 and sensitivity ($1 minus $5).
const l5Rows = [
  [0.5, [97.9, 1.8, 0.2, 0.0], 68.4],
  [1,   [83.1, 11.2, 4.1, 1.5], 44.0],
  [2,   [57.9, 21.3, 12.9, 7.8], 24.1],
];
for (const [T, wantPct, wantSens] of l5Rows) {
  const r = S.sampleDist(8, { T });
  wantPct.forEach((w, i) => near(`L5 $8 T=${T} ${S.WORDS[i]} (%)`, r.probs[i] * 100, w));
  near(`L5 sensitivity T=${T} (pts)`, S.sensitivity({ T }), wantSens, 0.06);
}

// Lessons 6-8: tail filters at $8, T=1.
const l8Rows = [
  ['none',        {},            [83.1, 11.2, 4.1, 1.5],   [true, true, true, true]],
  ['top-k 2',     { topK: 2 },   [88.1, 11.9, 0, 0],       [true, true, false, false]],
  ['top-p 0.95',  { topP: 0.95 },[84.4, 11.4, 4.2, 0],     [true, true, true, false]],
  ['top-p 0.8',   { topP: 0.8 }, [100.0, 0, 0, 0],         [true, false, false, false]],
  ['min-p 0.1',   { minP: 0.1 }, [88.1, 11.9, 0, 0],       [true, true, false, false]],
  ['min-p 0.2',   { minP: 0.2 }, [100.0, 0, 0, 0],         [true, false, false, false]],
];
for (const [label, opts, wantPct, wantActive] of l8Rows) {
  const r = S.sampleDist(8, opts);
  check(`L8 ${label} active mask`, JSON.stringify(r.active) === JSON.stringify(wantActive), JSON.stringify(r.active));
  wantPct.forEach((w, i) => near(`L8 ${label} ${S.WORDS[i]} (%)`, r.probs[i] * 100, w));
}
// min-p = 0.3 cuts accept at $1 while keeping both at $5, raising sensitivity from 44.0 to 62.2 pts.
near('L8 min-p 0.3 raises sensitivity ($1 minus $5)', S.sensitivity({ minP: 0.3, T: 1 }), 62.2, 0.06);

// The older 4-word offer model with an order switch (S.sampleDist, order). No lesson uses it since Lesson 9 became the
// 7-word widget below; kept because the code is still there and these numbers check it.
const ordLast = S.sampleDist(8, { T: 2, topP: 0.8, order: 'temp-last' });
check('L9 temp-last keeps only accept', JSON.stringify(ordLast.active) === JSON.stringify([true, false, false, false]), JSON.stringify(ordLast.active));
near('L9 temp-last accept (%)', ordLast.probs[0] * 100, 100.0);

const ordFirst = S.sampleDist(8, { T: 2, topP: 0.8, order: 'temp-first' });
check('L9 temp-first keeps accept, reject, maybe', JSON.stringify(ordFirst.active) === JSON.stringify([true, true, true, false]), JSON.stringify(ordFirst.active));
near('L9 temp-first accept (%)', ordFirst.probs[0] * 100, 62.9);
near('L9 temp-first reject (%)', ordFirst.probs[1] * 100, 23.1);
near('L9 temp-first maybe (%)', ordFirst.probs[2] * 100, 14.0);

// Lesson 9: 7-word side-by-side widget math (T, top_p, min_p in both orders).
check('L9 7-word distribution has exactly 7 words', S.ORDER_WORDS.length === 7 && S.ORDER_SCORES.length === 7, S.ORDER_WORDS.length);
const l9Raw = S.sampleFromScores(S.ORDER_SCORES, { T: 1 });
[75.6, 10.2, 6.2, 3.8, 2.3, 1.4, 0.5].forEach((want, i) =>
  near(`L9 7-word T=1 ${S.ORDER_WORDS[i]} (%)`, l9Raw.probs[i] * 100, want));

// Start state: T = 2.0, top-p = 0.85, min-p = 0.10 (must fail if order is ignored).
const cmpStart = S.compareOrders({ T: 2, topP: 0.85, minP: 0.1 });
check('L9 order control (T=2, topP=0.85, minP=0.10): orders keep different words',
  JSON.stringify(cmpStart.tempLast.active) !== JSON.stringify(cmpStart.tempFirst.active),
  JSON.stringify(cmpStart.tempLast.active));
check('L9 start: temp-last keeps 2 words and temp-first keeps 5 words',
  cmpStart.tempLast.keptCount === 2 && cmpStart.tempFirst.keptCount === 5,
  `${cmpStart.tempLast.keptCount} vs ${cmpStart.tempFirst.keptCount}`);
check('L9 start: maybe, depends, well survive only in temp-first',
  JSON.stringify(cmpStart.onlyTempFirst) === JSON.stringify(['maybe', 'depends', 'well']) && cmpStart.onlyTempLast.length === 0,
  JSON.stringify(cmpStart.diffWords));
[73.1, 26.9, 0, 0, 0, 0, 0].forEach((want, i) =>
  near(`L9 start temp-last ${S.ORDER_WORDS[i]} (%)`, cmpStart.tempLast.probs[i] * 100, want));
[48.7, 17.9, 14.0, 10.9, 8.5, 0, 0].forEach((want, i) =>
  near(`L9 start temp-first ${S.ORDER_WORDS[i]} (%)`, cmpStart.tempFirst.probs[i] * 100, want));
near('L9 start temp-last unreadable (%)', cmpStart.tempLast.unreadable * 100, 0.0);
near('L9 start temp-first unreadable (%)', cmpStart.tempFirst.unreadable * 100, 33.3);

// min-p = 0.16 at T = 2.0 (top-p = 1.00): temp-last cuts even reject (1 kept), temp-first keeps 5.
const cmpMinP = S.compareOrders({ T: 2, topP: 1, minP: 0.16 });
check('L9 order control (T=2, minP=0.16): temp-last keeps 1 word while temp-first keeps 5',
  cmpMinP.tempLast.keptCount === 1 && cmpMinP.tempFirst.keptCount === 5,
  `${cmpMinP.tempLast.keptCount} vs ${cmpMinP.tempFirst.keptCount}`);
near('L9 T=1 reject ratio to accept (%)', (cmpMinP.tempLast.preFilterProbs[1] / cmpMinP.tempLast.preFilterProbs[0]) * 100, 13.5);
near('L9 T=2 reject ratio to accept (%)', (cmpMinP.tempFirst.preFilterProbs[1] / cmpMinP.tempFirst.preFilterProbs[0]) * 100, 36.8);
near('L9 T=2 well ratio to accept (%)', (cmpMinP.tempFirst.preFilterProbs[4] / cmpMinP.tempFirst.preFilterProbs[0]) * 100, 17.4);
near('L9 minP=0.16 temp-last accept (%)', cmpMinP.tempLast.probs[0] * 100, 100.0);

// Cooling (T = 0.5, top-p = 0.90, min-p = 0.06): direction flips (temp-last keeps 3, temp-first keeps 1).
const cmpCool = S.compareOrders({ T: 0.5, topP: 0.9, minP: 0.06 });
check('L9 order control (T=0.5): direction flips so temp-last keeps 3 words and temp-first keeps 1',
  cmpCool.tempLast.keptCount === 3 && cmpCool.tempFirst.keptCount === 1 &&
  JSON.stringify(cmpCool.onlyTempLast) === JSON.stringify(['reject', 'maybe']),
  `${cmpCool.tempLast.keptCount} vs ${cmpCool.tempFirst.keptCount}`);
near('L9 T=0.5 pre-filter accept (%)', cmpCool.tempFirst.preFilterProbs[0] * 100, 97.2);
[97.6, 1.8, 0.7, 0, 0, 0, 0].forEach((want, i) =>
  near(`L9 T=0.5 temp-last ${S.ORDER_WORDS[i]} (%)`, cmpCool.tempLast.probs[i] * 100, want));
near('L9 T=0.5 temp-first accept (%)', cmpCool.tempFirst.probs[0] * 100, 100.0);

// Neutral T = 1 and greedy T = 0: both orders match identically.
const cmpT1 = S.compareOrders({ T: 1, topP: 0.85, minP: 0.1 });
check('L9 T=1: both orders keep identical words and probabilities',
  cmpT1.diffWords.length === 0 && cmpT1.tempLast.probs.every((p, i) => Math.abs(p - cmpT1.tempFirst.probs[i]) < 1e-12),
  JSON.stringify(cmpT1.diffWords));
const cmpT0 = S.compareOrders({ T: 0, topP: 0.85, minP: 0.1 });
check('L9 T=0: both orders pick greedy top word accept',
  cmpT0.tempLast.probs[0] === 1 && cmpT0.tempFirst.probs[0] === 1 && cmpT0.diffWords.length === 0,
  JSON.stringify([cmpT0.tempLast.probs, cmpT0.tempFirst.probs]));

// Lesson 10: repeat_last_n window over TOKEN_STRIP.
check('L10 repeat_last_n=0 counts none', JSON.stringify(S.countsFromWindow(0).counts) === '[0,0,0,0]', JSON.stringify(S.countsFromWindow(0)));
const w6 = S.countsFromWindow(6);
check('L10 repeat_last_n=6 misses answer words and sees 3 quotes', JSON.stringify(w6.counts) === '[0,0,0,0]' && w6.quoteCount === 3, JSON.stringify(w6));
check('L10 repeat_last_n=11 catches reject only', JSON.stringify(S.countsFromWindow(11).counts) === '[0,1,0,0]', JSON.stringify(S.countsFromWindow(11)));
check('L10 repeat_last_n=13 catches accept and reject', JSON.stringify(S.countsFromWindow(13).counts) === '[1,1,0,0]', JSON.stringify(S.countsFromWindow(13)));

// Lesson 11: repeat_penalty with +4 shift (and without shift).
const seenOnce = [1, 1, 0, 0];
const l11Cases = [
  ['$1, none',       1, 1.0, 4, [12.9, 57.9, 21.3, 7.8],  29.1, 81.8],
  ['$5, none',       5, 1.0, 4, [52.3, 31.7, 11.7, 4.3],  16.0, 37.8],
  ['$1, repeat 1.5', 1, 1.5, 4, [11.2, 30.5, 42.6, 15.7], 58.3, 73.1],
  ['$5, repeat 1.5', 5, 1.5, 4, [32.4, 23.2, 32.4, 11.9], 44.3, 41.7],
];
for (const [label, x, rp, shift, wantPct, wantUnr, wantRej] of l11Cases) {
  const r = S.sampleDist(x, { repeatPenalty: rp, shift, counts: seenOnce });
  wantPct.forEach((w, i) => near(`L11 ${label} ${S.WORDS[i]} (%)`, r.probs[i] * 100, w));
  near(`L11 ${label} unreadable (%)`, r.unreadable * 100, wantUnr);
  near(`L11 ${label} reject among readable (%)`, r.rejectReadable * 100, wantRej);
}
near('L11 sensitivity with +4 shift, no penalty', S.sensitivity({ shift: 4, repeatPenalty: 1, counts: seenOnce }), 44.0, 0.06);
near('L11 sensitivity with +4 shift, repeat 1.5', S.sensitivity({ shift: 4, repeatPenalty: 1.5, counts: seenOnce }), 31.4, 0.06);
near('L11 sensitivity with no shift, repeat 1.5', S.sensitivity({ shift: 0, repeatPenalty: 1.5, counts: seenOnce }), 48.7, 0.06);

// Lesson 12: presence_penalty and frequency_penalty.
const l12Cases = [
  ['$1, presence 1.5', 1, [6.4, 28.7, 47.4, 17.4],  64.8, 81.8],
  ['$5, presence 1.5', 5, [33.6, 20.4, 33.6, 12.4], 46.0, 37.8],
];
for (const [label, x, wantPct, wantUnr, wantRej] of l12Cases) {
  const r = S.sampleDist(x, { presPenalty: 1.5, shift: 4, counts: seenOnce });
  wantPct.forEach((w, i) => near(`L12 ${label} ${S.WORDS[i]} (%)`, r.probs[i] * 100, w));
  near(`L12 ${label} unreadable (%)`, r.unreadable * 100, wantUnr);
  near(`L12 ${label} reject among readable (%)`, r.rejectReadable * 100, wantRej);
}
near('L12 sensitivity stays 44.0 with equal presence penalty', S.sensitivity({ presPenalty: 1.5, shift: 4, counts: seenOnce }), 44.0, 0.06);
const eqFreq = S.sampleDist(5, { freqPenalty: 0.5, shift: 4, counts: [1, 1, 0, 0] }).rejectReadable;
const uneqFreq = S.sampleDist(5, { freqPenalty: 0.5, shift: 4, counts: [1, 3, 0, 0] }).rejectReadable;
check('L12 unequal counts tilt frequency_penalty', uneqFreq < eqFreq, `${uneqFreq.toFixed(3)} vs ${eqFreq.toFixed(3)}`);

// Lesson 13: unreadable replies and fake sensitivity drop.
const b13 = S.unreadableBounds(48, 12, 40);
near('L13 observed reject rate (%)', b13.observedReject * 100, 20.0);
near('L13 min true reject rate (%)', b13.minTrueReject * 100, 12.0);
near('L13 max true reject rate (%)', b13.maxTrueReject * 100, 52.0);
const gapClean = (S.unreadableBounds(20, 80, 0).observedReject - S.unreadableBounds(60, 40, 0).observedReject) * 100;
const gapMasked = (S.unreadableBounds(20, 40, 40).observedReject - S.unreadableBounds(60, 40, 0).observedReject) * 100;
near('L13 clean sensitivity (pts)', gapClean, 40.0);
near('L13 masked sensitivity when 40 $1 rejects turn unreadable (pts)', gapMasked, 26.7);

// Lesson 14: at T=0, tail filters do nothing while repeat_penalty can flip a greedy choice.
const t0Off = S.sampleDist(8, { T: 0 }).probs;
const t0TopP = S.sampleDist(8, { T: 0, topP: 0.8 }).probs;
const t0MinP = S.sampleDist(8, { T: 0, minP: 0.5 }).probs;
check('L14 tail filters do nothing at T=0', JSON.stringify(t0Off) === JSON.stringify(t0TopP) && JSON.stringify(t0Off) === JSON.stringify(t0MinP), JSON.stringify([t0Off, t0TopP, t0MinP]));
const t0Pen = S.sampleDist(6, { T: 0, shift: 4, repeatPenalty: 3, counts: [1, 0, 0, 0] }).probs;
check('L14 strong repeat_penalty flips T=0 winner when accept repeated', t0Pen[1] === 1, JSON.stringify(t0Pen));

// Lesson 15: odds and odds ratio.
near('L15 odds at 50%', S.oddsFromProb(0.5), 1.0, 1e-12);
near('L15 odds ratio 2 from 50% (%)', S.applyOddsRatio(0.5, 2) * 100, 66.7);
near('L15 odds ratio 0.5 from 50% (%)', S.applyOddsRatio(0.5, 0.5) * 100, 33.3);

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);
