# one-neuron

Interactive lessons on how a neural network learns, starting from a single neuron that plays the
responder in the Ultimatum Game. Each lesson has three columns: a reading, a lab you can drag and
step through, and the lesson's math (rendered with KaTeX; debug mode adds a plain-text version of each formula).
Every term and symbol shows its definition when you hover it.

The lab panels are lettered so the page can be talked about: **Figure A** the neuron, **B** the
activation function, **C** the controls (w, b, x, and η from lesson 2), **D** the output curve,
**Table A / Figure E / Listing A** the tabbed panel (the Table, Train and Code views). A control appears in the lesson that teaches it. The right column
lists the lesson's new symbols (variables) apart from its new terms (A to Z), and keeps the lesson's
math rules (each tagged algebra or calculus) in a collapsed "Math rules used here" box. The **debug** checkbox in the header (author view,
remembered in the browser) adds the live numbers, a term-id check, term ids in hover callouts, and
handles for the reading sections (R1, R2 ...) and math rows (M1, M2 ...).

**Widescreen only:** laid out for a 1920x1080 screen at 100% zoom.

## Lessons

1. **One neuron, one forward pass:** input, weight, bias, weighted sum, sigmoid, the decision boundary and decision threshold, other activation functions.
2. **Training, one step by hand:** the target, the error p − y, gradients, the learning rate η, the update rules, backpropagation vs gradient descent.
3. **The training loop, as code:** epochs, the loss curve, the learning rate, and a line-by-line stepper for the Python loop with a variables table.

More to come: why the error is exactly p − y (the loss), a hidden layer, softmax and sampling.

## Use

Open `index.html` in a browser (no server and no build step). The math needs an internet connection
to load KaTeX; without it the formulas show as TeX source.

## Checks

```bash
node tests/neuron.test.cjs                       # the math, against every number quoted in the lessons
node tests/content.test.cjs                      # the lesson and glossary data: term ids, symbols, sliders per lesson
brave-browser --headless=new --virtual-time-budget=5000 \
  --dump-dom "file://$PWD/index.html#/1/selftest" | grep -E 'PASS|FAIL'   # drives the real page
```

## Files

| Path | What |
| --- | --- |
| `js/neuron.js` | The math only (activations, forward pass, one training step, epoch, loss). Used by the page and the tests. |
| `js/lessons.js` | Lesson content as data: reading, math, new terms, starting state. |
| `js/glossary.js` | Every term and symbol, with the lesson that introduces it. `kind: 'symbol'` entries are listed apart from the words. |
| `js/lab.js`, `js/stepper.js` | The lab (diagram, sliders, curve, Table and Train tabs) and the Code tab stepper. |
| `js/render.js`, `js/app.js` | Markup and KaTeX helpers; lesson pages, term lists, hover definitions, glossary, debug mode. |
| `js/selftest.js` | Runs only with `selftest` in the address; clicks through the page and reports PASS/FAIL. |
| `style-guide.html`, `js/styleguide.js` | The style guide: every colour with what it means, and the type scale; reads the real values from the stylesheet. Linked from the header in debug mode. |
| `PLAN.md` | The design plan. |
