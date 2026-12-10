# neuron-by-neuron

> **Status (2026-12-10): this project now lives inside a private learning system and is no longer updated here.** The
> last version is the final commit of this repository. Later changes are made in the private copy.

Interactive lessons on how a neural network learns, starting from a single neuron that plays the
responder in the Ultimatum Game. Each lesson has three columns: a reading, a lab you can drag and
step through, and the lesson's math (rendered with KaTeX; debug mode adds a plain-text version of each formula).
Every term and symbol shows its definition when you hover it.

The lab panels are lettered so the page can be talked about:
- **Lessons 1 to 3 (`js/lab.js`, `js/stepper.js`):** **Figure A** the neuron, **B** the activation function, **C** the controls (w, b, x, and η from lesson 2), **D** the output curve, and **Table A / Figure E / Listing A** (Table, Train, and Code views).
- **Lessons 4 to 15 (`js/sampling-lab.js`):** **Figure A** the 4-word probability bars (or token window, unreadable bounds, plumbing check, or odds explorer), **Figure B** the lesson's sampling controls, and **Figure C** probabilities across offers.

A control appears only in the lesson that teaches it. The header includes a lesson dropdown jumper (`Back` / `Next` beside it), an `Auto / Light / Dark` theme switch, and boolean toggle buttons for `Hints`, `Debug` (author view: live state, `window.Debug` getters/setters, term-id lint, R/M handles, plain-text twins), `Style guide` (in-page drawer in debug mode), and `Glossary`. The right column lists the lesson's new symbols apart from its new terms (A to Z), keeps math rules in a collapsed "Math rules used here" box, and stacks nested hover definitions (capped at 3) when pointing inside equations.

**Widescreen only:** laid out for a 1920x1080 screen at 100% zoom.

## Lessons

1. **One neuron, one forward pass:** input, weight, bias, weighted sum, sigmoid, decision boundary and decision threshold, other activation functions.
2. **Training, one step by hand:** target, error p − y, gradients, learning rate η, update rules, backpropagation vs gradient descent.
3. **The training loop, as code:** epochs, loss curve, learning rate, line-by-line Python stepper with a variables table.
4. **From scores to one word:** four-word toy (`accept`, `reject`, `maybe`, `well`), softmax weighted die, greedy T = 0, two-word sigmoid equivalence, shift invariance, Level and Sensitivity.
5. **Temperature:** dividing scores by T; why temperature pushes Level toward or away from the underdog and lowers Sensitivity.
6. **The tail, and top-k:** trimming low-probability tail words and rescaling to 100%.
7. **top-p:** cumulative nucleus cutoff; higher top-p keeps more of the tail.
8. **min-p, next to top-p:** leader-relative cutoff; higher min-p removes more of the tail (opposite direction to top-p).
9. **The order of the steps:** side-by-side 7-word comparison of temperature last (llama.cpp default chain) vs temperature first across T, top-p, and min-p.
10. **Which words count (repeat_last_n):** token window slider over prompt instructions and JSON output.
11. **repeat_penalty:** divide positive scores / multiply non-positive scores, +4 shift sensitivity flip.
12. **presence_penalty and frequency_penalty:** flat subtraction vs per-count subtraction.
13. **Unreadable replies and the rejection rate:** observed rate vs true-rate bounds and masked sensitivity drops.
14. **Did the setting arrive?:** plumbing checks for silent ignoring (T = 0 vs T > 0).
15. **Odds ratios, and putting it together:** odds = p / (1 − p), odds ratio, and the Level / Sensitivity summary table.

More to come: **Lesson 16** will cover the cross-entropy loss and why the error is p − y, followed by a hidden layer.

## Use

Open `index.html` in a browser (no server and no build step). The math needs an internet connection
to load KaTeX; without it the formulas show as TeX source.

## Checks

```bash
node tests/neuron.test.cjs                       # neuron math against lessons 1 to 3
node tests/sampling.test.cjs                     # sampling math against lessons 4 to 15
node tests/content.test.cjs                      # lesson and glossary data: term ids, symbols, sliders, theme tokens
node tests/order-widget.test.cjs                 # Lesson 9 side-by-side order widget and slider updates
"/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" --headless=new --virtual-time-budget=5000 \
  --dump-dom "file://$PWD/index.html#/1/selftest" | grep -E 'PASS|FAIL'   # drives the real page (macOS)
```

## Files

| Path | What |
| --- | --- |
| `js/neuron.js` | Neuron math only (activations, forward pass, one training step, epoch, loss). Used by the page and tests. |
| `js/sampling.js` | Sampling math only (4-word softmax, top-k, top-p, min-p, step order, penalties, unreadable bounds, odds). No DOM. |
| `js/lessons.js` | Lesson content as data: reading, math, new terms, starting state, widget & slider list. |
| `js/glossary.js` | Every term and symbol, with the lesson that introduces it. `kind: 'symbol'` entries are listed apart from words. |
| `js/lab.js`, `js/stepper.js` | Neuron lab (lessons 1 to 3) and the Code tab Python stepper. |
| `js/sampling-lab.js` | Sampling lab (lessons 4 to 15): 4-word bars, token window strip, unreadable bounds, plumbing check, odds explorer. |
| `js/render.js`, `js/app.js` | Markup and KaTeX helpers; routing, lesson dropdown, stacked hover definitions, drawers, theme & live `Debug` API. |
| `js/selftest.js` | Runs only with `selftest` in the address; clicks through the page and reports PASS/FAIL. |
| `style-guide.html`, `js/styleguide.js`, `js/styleguide-page.js` | Style guide (also an in-page drawer in debug mode): every colour token (including `--unr`) and type scale. |
| `PLAN.md` | The design plan. |
