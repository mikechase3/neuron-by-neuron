// The colours and type the app uses, with what each one MEANS. The page (style-guide.html) reads each colour's
// real value from the stylesheet, so a swatch can never disagree with the app. tests/content.test.cjs checks that
// every colour variable in css/style.css is listed here.
(function (root) {
  'use strict';
  const TOKENS = [
    { v: '--bg', name: 'Page background', use: 'Behind everything.' },
    { v: '--panel', name: 'Panel', use: 'The card each figure, the reading and the math sit on.' },
    { v: '--fg', name: 'Main text', use: 'Body text, symbols and formulas: the things to remember.' },
    { v: '--mut', name: 'Quiet text', use: 'The working: numbers put into a formula, names under symbols, axis numbers, small print, the decision threshold line.' },
    { v: '--line', name: 'Lines', use: 'Borders and thin dividers.' },
    { v: '--soft', name: 'Soft tint', use: 'The chosen activation tile, code background, table header, the rules box.' },
    { v: '--hl', name: 'Highlight', use: 'The current row of a table, the current line of code, the watch-out box; in Lesson 9, a word that survives in one step order but not the other.' },
    { v: '--acc', name: 'Interface blue', use: 'The app talking: headings, buttons, hover underlines, figure labels, slider fill. Never a variable, never data.' },
    { v: '--acc2', name: 'Orange', use: 'The current offer: the dot on the curve. Debug mode (author view) also uses it for its handles.' },
    { v: '--ref', name: 'Purple', use: 'The decision boundary: the dotted vertical line.' },
    { v: '--out', name: 'Teal', use: 'The neuron\'s output: the curve, its offer dots, the activation sketches.' },
    { v: '--ok', name: 'Green', use: 'The word "accept".' },
    { v: '--bad', name: 'Red', use: 'The word "reject".' },
    { v: '--unr', name: 'Amber (unreadable)', use: 'Unreadable replies (the tail words such as "maybe" and "well"; in Lesson 9 also "depends", "wait" and "hmm") that a program waiting for accept or reject cannot use.' },
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = { TOKENS };
  else root.TOKENS = TOKENS;
})(typeof window !== 'undefined' ? window : globalThis);
