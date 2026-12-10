# Plan

A small, self-contained web app of lessons on how a neural network learns and how a language model turns scores into one chosen word. One neuron plays the responder in the Ultimatum Game; lessons 4 to 15 extend it to softmax and sampling; lesson 16 (planned) covers the loss and why the error is p − y, followed by a hidden layer.

**Widescreen only.** Laid out for a 1920x1080 display at 100% zoom. No phone or e-reader layout.

## Layout (one screen, no page scroll; each column scrolls on its own)

```
+-------------------------------------------------------------------------------------------+
| neuron-by-neuron  < Back  [Lesson N of 15 v]  Next >  [Reset] [Auto|Light|Dark] [Hints] [Debug] |
+----------------------+------------------------------------------+-------------------------+
| READING              | LAB (interactive)                        | MATH                    |
| lesson text,         | Lessons 1-3: diagram, tiles, sliders,    | this lesson's formulas, |
| worked example,      |   curve, [Table] [Train] [Code]          | KaTeX (real fractions), |
| "try these" prompts  | Lessons 4-15: 4-word probability bars    | each with a collapsible |
| that set the lab     |   (or token window / bounds / plumbing / | plain-text version      |
| ("set ..." buttons)  |   odds), lesson sliders, offer table     | NEW TERMS in this lesson|
+----------------------+------------------------------------------+-------------------------+
```

- **Figures:** each lab panel has a letter in its title: Lessons 1 to 3 use A-D and Table A / Figure E / Listing A; Lessons 4 to 15 use Figure A (main display), Figure B (controls for that lesson), and Figure C (across-offers table). Each lesson shows only the sliders and switches it needs (`sliders`, `switches`, `widget` in `lessons.js`).
- **Right column:** the math list keeps a lesson's rules (`group: 'rules'`, tagged `branch: 'algebra'` or `'calculus'`) in a collapsed "Math rules used here" box. "New in this lesson" lists symbols first (`kind: 'symbol'` in `glossary.js`), then terms A to Z. The Glossary drawer is the full dictionary.
- **Colour meaning (style guide, `style-guide.html` / in-page drawer):** formula and symbols are full strength; numbers put into them are grey (the working). Interface blue is for the app itself (headings, buttons, hover, slider fill) and is never a variable. Orange is the current offer, purple the decision boundary, teal the neuron's output, green accept, red reject, amber (`--unr`) unreadable replies (`maybe`, `well`).
- **Header controls:** `Auto / Light / Dark` theme selector (saved), `Hints` boolean toggle (saved), `Debug` boolean toggle (saved; exposes live `window.Debug` getters/setters, term-id lint, R/M handles, and the in-page `Style guide` drawer), and `Glossary` drawer toggle.
- **Reset** returns the lab to the current lesson's starting state.
- **Hover definitions:** every term and symbol is marked; hovering inside nested math stacks up to `maxHoverStack` (default 3) definitions in one callout popup.
- **Math:** KaTeX from a CDN (pinned version), so fractions render cleanly. Every formula keeps a plain-text twin in a collapsible, shown only in debug mode.
- **Train & Code tabs (lessons 2 to 3):** label rule y = 1 if x ≥ 5, learning rate η, step/epoch controls, and the 11-line Python stepper.

## Lessons

1. **One neuron, forward pass.** Inputs, weight, bias, weighted sum z, sigmoid, P(accept), decision boundary and decision threshold (p ≥ 0.5).
2. **Training, one step by hand.** Target y, error p − y, gradient, learning rate η, the update rules, the chain rule; backpropagation versus gradient descent.
3. **The training loop as code.** Epochs, the loss curve, learning rate too small or too large, the code stepper.
4. **From scores to one word.** Four-word toy (`accept`, `reject`, `maybe`, `well`), softmax weighted die, greedy T = 0, two-word sigmoid match, shift invariance, Level and Sensitivity.
5. **Temperature.** Dividing logits by T; Level and Sensitivity effects.
6. **The tail, and top-k.** Trimming low-probability tail words and rescaling.
7. **top-p.** Cumulative probability cutoff; higher top-p keeps more of the tail.
8. **min-p, next to top-p.** Top-share cutoff; higher min-p removes more of the tail.
9. **The order of the steps.** Side-by-side 7-word distribution comparing temperature last (llama.cpp default chain) vs temperature first across T, top-p, and min-p.
10. **Which words count (repeat_last_n).** Token window over instructions and JSON punctuation.
11. **repeat_penalty.** Sign-dependent divide/multiply rule and +4 shift sensitivity reversal.
12. **presence_penalty and frequency_penalty.** Flat subtraction vs per-count subtraction.
13. **Unreadable replies and the rejection rate.** Observed rate vs true-rate bounds and masked sensitivity.
14. **Did the setting arrive?** Plumbing verification at T = 0 vs T > 0.
15. **Odds ratios, and putting it together.** Odds, odds ratio, and Level/Sensitivity synthesis.
16. **Planned next:** the cross-entropy loss and why the error is exactly p − y, then a hidden layer.

## Files

```
index.html               shell: header, three columns, lesson dropdown, drawers
css/style.css            light and dark themes, widescreen grid, sampling bars/chips
js/neuron.js             neuron math only (no DOM)
js/sampling.js           sampling math only (no DOM)
js/glossary.js           every term: id, label, definition, lesson introduced
js/lessons.js            lesson content as data: title, reading HTML, math list, new terms, start state
js/lab.js                neuron lab (diagram, sliders, curve, table, train tab)
js/sampling-lab.js       sampling lab (4-word bars, 7-word order pair, token window, unreadable bounds, verify, odds)
js/stepper.js            Python stepper (lesson 3)
js/render.js             number formatting, KaTeX, lesson markup
js/app.js                routing (#/1 .. #/15), stacked hover callouts, drawers, Debug API
js/selftest.js           page self-test (only with "selftest" in the address)
tests/neuron.test.cjs    node test of neuron math against worked numbers in lessons 1 to 3
tests/sampling.test.cjs  node test of sampling math against worked numbers in lessons 4 to 15
tests/content.test.cjs   node test of lesson/glossary integrity and theme tokens
tests/order-widget.test.cjs  node test of Lesson 9 side-by-side order widget and sliders
```

No build step, no framework, and no ES modules (they do not load from file://). `node tests/neuron.test.cjs` and `node tests/sampling.test.cjs` verify every worked number printed in the lessons.
