// Sampling math for lessons 4 to 15, and nothing else (no DOM code), so tests load the same file.
// Works as a browser global (window.Sampling) and as a Node module (require).
(function (root) {
  'use strict';

  const WORDS = ['accept', 'reject', 'maybe', 'well'];
  const READABLE = [true, true, false, false];

  // Lesson 9 side-by-side 7-word distribution: two readable replies and five unreadable tail replies.
  const ORDER_WORDS = ['accept', 'reject', 'maybe', 'depends', 'well', 'wait', 'hmm'];
  const ORDER_READABLE = [true, true, false, false, false, false, false];
  const ORDER_SCORES = [3.0, 1.0, 0.5, 0.0, -0.5, -1.0, -2.0];

  // Lesson 10 token strip: instructions followed by the start of a JSON reply.
  // 16 tokens total: repeat_last_n = 6 covers {"answer":"; 11 covers "reject"; 13..16 covers "accept" and "reject".
  const TOKEN_STRIP = [
    { tok: 'Offer', role: 'inst' },
    { tok: '$8.', role: 'inst' },
    { tok: 'Answer', role: 'inst' },
    { tok: 'accept', role: 'inst', wordIdx: 0 },
    { tok: 'or', role: 'inst' },
    { tok: 'reject', role: 'inst', wordIdx: 1 },
    { tok: 'only', role: 'inst' },
    { tok: 'in', role: 'inst' },
    { tok: 'JSON.', role: 'inst' },
    { tok: 'Reply:', role: 'inst' },
    { tok: '{', role: 'reply' },
    { tok: '"', role: 'reply' },
    { tok: 'answer', role: 'reply' },
    { tok: '"', role: 'reply' },
    { tok: ':', role: 'reply' },
    { tok: '"', role: 'reply' },
  ];

  // Base logits for the 4 words, optionally shifted by a constant (used in lessons 11-12).
  function baseScores(x, { w = 0.5, b = -2, shift = 0 } = {}) {
    const z = w * x + b;
    return [z + shift, 0 + shift, -1 + shift, -2 + shift];
  }

  // Count how many times each of the 4 candidate words (and quote marks) appears in the last N tokens.
  function countsFromWindow(repeatLastN, tokens = TOKEN_STRIP) {
    const n = Math.max(0, Math.min(tokens.length, Math.round(Number(repeatLastN) || 0)));
    const windowStart = tokens.length - n;
    const counts = [0, 0, 0, 0];
    let quoteCount = 0;
    for (let i = windowStart; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.wordIdx !== undefined) counts[t.wordIdx]++;
      if (t.tok === '"') quoteCount++;
    }
    return { windowStart, counts, quoteCount };
  }

  // Apply repeat_penalty (theta), then frequency_penalty (alpha_f) and presence_penalty (alpha_p).
  // repeat_last_n = 0 turns all three penalties off.
  function applyPenalties(scores, counts = [0, 0, 0, 0], {
    repeatPenalty = 1,
    freqPenalty = 0,
    presPenalty = 0,
    repeatLastN = 16,
  } = {}) {
    if (repeatLastN <= 0) return scores.slice();
    return scores.map((raw, i) => {
      const c = counts[i] || 0;
      if (c <= 0) return raw;
      let s = raw;
      if (repeatPenalty !== 1) s = s > 0 ? s / repeatPenalty : s * repeatPenalty;
      if (freqPenalty !== 0) s -= freqPenalty * c;
      if (presPenalty !== 0) s -= presPenalty;
      return s;
    });
  }

  // Softmax over active indices. T = 0 selects the highest active score greedily.
  function softmax(scores, T = 1, active = [true, true, true, true]) {
    const probs = scores.map(() => 0);
    const idxs = [];
    for (let i = 0; i < scores.length; i++) if (active[i]) idxs.push(i);
    if (!idxs.length) return probs;
    if (T <= 0) {
      let best = idxs[0];
      for (const i of idxs) if (scores[i] > scores[best]) best = i;
      probs[best] = 1;
      return probs;
    }
    const scaled = idxs.map((i) => scores[i] / T);
    const maxS = Math.max(...scaled);
    let sum = 0;
    const exps = scaled.map((v) => { const e = Math.exp(v - maxS); sum += e; return e; });
    for (let j = 0; j < idxs.length; j++) probs[idxs[j]] = exps[j] / sum;
    return probs;
  }

  function renorm(probs, active) {
    let sum = 0;
    for (let i = 0; i < probs.length; i++) if (active[i]) sum += probs[i];
    return probs.map((p, i) => (active[i] && sum > 0 ? p / sum : 0));
  }

  function filterTopK(probs, active, k) {
    const nextActive = active.slice();
    if (!k || k <= 0 || k >= probs.length) return { probs: probs.slice(), active: nextActive };
    const order = probs.map((p, i) => i).filter((i) => nextActive[i]).sort((a, b) => probs[b] - probs[a]);
    for (let j = k; j < order.length; j++) nextActive[order[j]] = false;
    return { probs: renorm(probs, nextActive), active: nextActive };
  }

  function filterTopP(probs, active, topP) {
    const nextActive = active.slice();
    if (topP === undefined || topP === null || topP >= 1) return { probs: probs.slice(), active: nextActive };
    const order = probs.map((p, i) => i).filter((i) => nextActive[i]).sort((a, b) => probs[b] - probs[a]);
    let cum = 0;
    let keepCount = 0;
    for (const i of order) {
      keepCount++;
      cum += probs[i];
      if (cum >= topP - 1e-12) break;
    }
    for (let j = keepCount; j < order.length; j++) nextActive[order[j]] = false;
    return { probs: renorm(probs, nextActive), active: nextActive };
  }

  function filterMinP(probs, active, minP) {
    const nextActive = active.slice();
    if (!minP || minP <= 0) return { probs: probs.slice(), active: nextActive };
    let pMax = 0;
    for (let i = 0; i < probs.length; i++) if (nextActive[i] && probs[i] > pMax) pMax = probs[i];
    const cutoff = minP * pMax - 1e-12;
    for (let i = 0; i < probs.length; i++) if (nextActive[i] && probs[i] < cutoff) nextActive[i] = false;
    return { probs: renorm(probs, nextActive), active: nextActive };
  }

  // Full sampling pipeline for offer x.
  // order: 'temp-last' (llama.cpp default: filters on T=1, then applies T) or 'temp-first' (applies T, then filters).
  function sampleDist(x, opts = {}) {
    const o = Object.assign({
      w: 0.5,
      b: -2,
      shift: 0,
      T: 1,
      topK: 0,
      topP: 1,
      minP: 0,
      order: 'temp-last',
      repeatPenalty: 1,
      freqPenalty: 0,
      presPenalty: 0,
      repeatLastN: 16,
      counts: [0, 0, 0, 0],
    }, opts);

    const rawScores = baseScores(x, o);
    const scores = applyPenalties(rawScores, o.counts, o);
    let active = [true, true, true, true];
    let probs;

    if (o.order === 'temp-first') {
      probs = softmax(scores, o.T, active);
      if (o.T > 0) {
        ({ probs, active } = filterTopK(probs, active, o.topK));
        ({ probs, active } = filterTopP(probs, active, o.topP));
        ({ probs, active } = filterMinP(probs, active, o.minP));
      } else {
        active = probs.map((p) => p > 0);
      }
    } else {
      let f = softmax(scores, 1, active);
      ({ probs: f, active } = filterTopK(f, active, o.topK));
      ({ probs: f, active } = filterTopP(f, active, o.topP));
      ({ probs: f, active } = filterMinP(f, active, o.minP));
      probs = softmax(scores, o.T, active);
      if (o.T <= 0) active = probs.map((p) => p > 0);
    }

    const readable = probs[0] + probs[1];
    const unreadable = probs[2] + probs[3];
    const rejectReadable = readable > 0 ? probs[1] / readable : 0;
    return { rawScores, scores, probs, active, readable, unreadable, rejectReadable };
  }

  // Sampling pipeline over any score vector (used by Lesson 9's 7-word side-by-side comparison).
  // order: 'temp-last' (filters at T = 1, then applies T) or 'temp-first' (applies T, then filters).
  function sampleFromScores(scores, opts = {}) {
    const o = Object.assign({
      T: 1,
      topK: 0,
      topP: 1,
      minP: 0,
      order: 'temp-last',
      readableMask: null,
    }, opts);
    const mask = o.readableMask || (scores.length === ORDER_READABLE.length ? ORDER_READABLE : scores.map((_, i) => i < 2));
    let active = scores.map(() => true);
    let preFilterProbs;
    let probs;

    if (o.order === 'temp-first') {
      preFilterProbs = softmax(scores, o.T, active);
      probs = preFilterProbs;
      if (o.T > 0) {
        ({ probs, active } = filterTopK(probs, active, o.topK));
        ({ probs, active } = filterTopP(probs, active, o.topP));
        ({ probs, active } = filterMinP(probs, active, o.minP));
      } else {
        active = probs.map((p) => p > 0);
      }
    } else {
      preFilterProbs = softmax(scores, 1, active);
      let f = preFilterProbs;
      ({ probs: f, active } = filterTopK(f, active, o.topK));
      ({ probs: f, active } = filterTopP(f, active, o.topP));
      ({ probs: f, active } = filterMinP(f, active, o.minP));
      probs = softmax(scores, o.T, active);
      if (o.T <= 0) active = probs.map((p) => p > 0);
    }

    let keptCount = 0;
    let readable = 0;
    let unreadable = 0;
    for (let i = 0; i < probs.length; i++) {
      if (active[i]) keptCount++;
      if (mask[i]) readable += probs[i];
      else unreadable += probs[i];
    }
    const rejectReadable = readable > 0 && probs.length > 1 ? probs[1] / readable : 0;
    return {
      scores: scores.slice(),
      preFilterProbs,
      probs,
      active,
      keptCount,
      readable,
      unreadable,
      rejectReadable,
    };
  }

  // Run the exact same (T, topK, topP, minP) settings in both step orders on a word distribution.
  function compareOrders(opts = {}) {
    const words = opts.words || ORDER_WORDS;
    const scores = opts.scores || ORDER_SCORES;
    const readableMask = opts.readableMask || (scores.length === ORDER_READABLE.length ? ORDER_READABLE : scores.map((_, i) => i < 2));
    const tempLast = sampleFromScores(scores, Object.assign({}, opts, { order: 'temp-last', readableMask }));
    const tempFirst = sampleFromScores(scores, Object.assign({}, opts, { order: 'temp-first', readableMask }));
    const onlyTempLast = [];
    const onlyTempFirst = [];
    const diffWords = [];
    for (let i = 0; i < words.length; i++) {
      if (tempLast.active[i] !== tempFirst.active[i]) {
        diffWords.push(words[i]);
        if (tempLast.active[i]) onlyTempLast.push(words[i]);
        else onlyTempFirst.push(words[i]);
      }
    }
    return { words, scores, tempLast, tempFirst, diffWords, onlyTempLast, onlyTempFirst };
  }

  // Sensitivity in percentage points: reject share among readable replies at $1 minus at $5 (unrounded).
  function sensitivity(opts = {}) {
    return (sampleDist(1, opts).rejectReadable - sampleDist(5, opts).rejectReadable) * 100;
  }

  // Observed rejection rate and true-rate bounds when unreadable replies are dropped.
  function unreadableBounds(acceptCount, rejectCount, unreadableCount) {
    const readable = acceptCount + rejectCount;
    const total = readable + unreadableCount;
    return {
      observedReject: readable > 0 ? rejectCount / readable : 0,
      minTrueReject: total > 0 ? rejectCount / total : 0,
      maxTrueReject: total > 0 ? (rejectCount + unreadableCount) / total : 0,
    };
  }

  // Odds helpers (lesson 15).
  const oddsFromProb = (p) => p / (1 - p);
  const probFromOdds = (odds) => odds / (1 + odds);
  const applyOddsRatio = (p, or) => probFromOdds(oddsFromProb(p) * or);

  const Sampling = {
    WORDS,
    READABLE,
    ORDER_WORDS,
    ORDER_READABLE,
    ORDER_SCORES,
    TOKEN_STRIP,
    baseScores,
    countsFromWindow,
    applyPenalties,
    softmax,
    filterTopK,
    filterTopP,
    filterMinP,
    sampleDist,
    sampleFromScores,
    compareOrders,
    sensitivity,
    unreadableBounds,
    oddsFromProb,
    probFromOdds,
    applyOddsRatio,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Sampling;
  else root.Sampling = Sampling;
})(typeof window !== 'undefined' ? window : globalThis);
