// Lesson content as data. Markup inside `reading`:
//   {{id}} or {{id|text}}      a term with a hover definition (ids in glossary.js)
//   \( ... \)  and  \[ ... \]  inline and display math (KaTeX). \T{id}{tex} makes math hoverable.
//   [[set:{json}|button text]]  a button that sets the lab (w, b, x, act, eta, tab)
// Figures in the lab are lettered: A the neuron, B activation function, C controls, D output curve, then the tabbed panel (Table A, Figure E, Listing A).
// sliders: which sliders this lesson shows (a slider appears in the lesson that teaches it).
// math rows with group: 'rules' go in the collapsed "Math rules used here" box; branch: 'algebra' or 'calculus' tags each one.
// Dollar signs are plain text (no $...$ math), so offers like $8 are safe.
(function (root) {
  'use strict';

  const LESSONS = [
    {
      id: 1,
      title: 'One neuron, one forward pass',
      start: { w: 0.5, b: -2, x: 1, act: 'sigmoid', eta: 0.1, tab: 'table' },
      tabs: ['table'],
      sliders: ['w', 'b', 'x'],
      newTerms: ['ultimatum', 'equilibrium', 'fairness', 'neuron', 'input', 'x', 'w', 'b', 'parameters', 'init', 'z', 'logit', 'threshold',
                 'activation', 'sigmoid', 'e', 'negexp', 'p', 'preject', 'forward', 'fifty', 'linear', 'tanh', 'relu', 'hidden'],
      math: [
        { title: 'Weighted sum', tex: '\\T{z}{z = \\T{w}{w}\\cdot \\T{x}{x} + \\T{b}{b}}', text: 'z = w*x + b', note: '' },
        { title: 'Sigmoid (the activation)', tex: '\\T{sigmoid}{\\sigma(\\T{z}{z}) = \\dfrac{1}{1 + \\T{negexp}{\\T{e}{e}^{-\\T{z}{z}}}}}', text: 'sigma(z) = 1 / (1 + e^(-z))', note: '' },
        { title: 'The output', tex: '\\T{p}{p = \\T{sigmoid}{\\sigma}(\\T{z}{z}) = P(\\text{accept})}', text: 'p = sigma(z) = P(accept)', note: '' },
        { title: 'Probability of rejecting', tex: '\\T{preject}{P(\\text{reject}) = 1 - \\T{p}{p}}', text: 'P(reject) = 1 - p', note: '' },
        { title: 'Decision boundary', tex: '\\T{fifty}{\\T{z}{z} = 0 \\iff \\T{x}{x} = -\\dfrac{\\T{b}{b}}{\\T{w}{w}}}', text: 'decision boundary: z = 0, so x = -b / w', note: 'the offer where p = 0.5 exactly: b slides it, w sets the steepness there' },
        { group: 'rules', branch: 'algebra', title: 'Negative exponent rule', tex: '\\T{negexp}{a^{-n} = \\dfrac{1}{a^{n}}}', text: 'a^(-n) = 1 / a^n', note: 'A negative exponent means "one over". The sigmoid uses it: e^(-z) = 1 / e^z, and e^(-3) = 1 / e^3 ≈ 0.05.' },
        { group: 'rules', branch: 'algebra', title: 'Fractional exponent rule (a root)', tex: 'a^{1/n} = \\sqrt[n]{a}', text: 'a^(1/n) = the nth root of a', note: 'A fractional exponent means a root: 16^(1/2) = 4. Easy to mix up with the rule above (this lesson does not use it).' },
      ],
      reading: `
<h2>The game</h2>
<p>The {{ultimatum}}: a proposer splits a $10 pot and offers you {{x|x}} dollars. <b>Accept</b> and you get x. <b>Reject</b> and you both get $0.</p>
<p>The game-theory answer is to accept any offer above $0, because something beats nothing (the {{equilibrium|subgame-perfect equilibrium}}). People don't play that way: they reject lowball offers, a pattern called {{fairness|inequity aversion}}.</p>

<h2>The smallest network: one neuron</h2>
<p><b>Figure A</b> (top of the middle column) shows it: one {{input}} node, one output node, and one arrow between them that carries the {{w|weight}}, plus a second small arrow from below that carries the {{b|bias}}.</p>
<p>The neuron takes the {{z|weighted sum}} \\( \\T{z}{z = \\T{w}{w}\\cdot \\T{x}{x} + \\T{b}{b}} \\), then squashes it with the {{sigmoid}}, its {{activation}}. Out comes \\( \\T{p}{p} \\), the probability that it accepts. The neuron accepts when \\( \\T{threshold}{\\T{p}{p} \\ge 0.5} \\) (at least even odds), and rejects otherwise: that cutoff is the {{threshold|decision threshold}}, the same rule Figure B prints under each activation.</p>
<p>Only \\(\\T{w}{w}\\) and \\(\\T{b}{b}\\) can change. They are the {{parameters}}; before training they start as small random numbers ({{init}}).</p>

<h2>A forward pass in your head</h2>
<p>A {{forward}} runs one offer through with the parameters held fixed. With \\( \\T{w}{w} = 0.5,\\ \\T{b}{b} = -2 \\):</p>
<table class="work">
<tr><th>offer</th><th class="n">z = 0.5·x − 2</th><th class="n">e<sup>−z</sup></th><th class="n">p = σ(z)</th><th>reads as</th></tr>
<tr><td>$1</td><td class="n">−1.5</td><td class="n">4.48</td><td class="n">0.18</td><td>18% chance of accepting: mostly <b>reject</b></td></tr>
<tr><td>$4</td><td class="n">0</td><td class="n">1</td><td class="n">0.50</td><td>coin flip</td></tr>
<tr><td>$10</td><td class="n">3</td><td class="n">0.05</td><td class="n">0.95</td><td>mostly <b>accept</b></td></tr>
</table>
<p>For $10, using the {{negexp|negative-exponent rule}}:</p>
<p>\\[ \\T{negexp}{\\T{e}{e}^{-3} = \\dfrac{1}{\\T{e}{e}^{3}}} = \\dfrac{1}{20.1} \\approx 0.05, \\qquad \\T{p}{p} = \\dfrac{1}{1.05} \\approx 0.95 \\]</p>
<p><b>The sign of z decides the lean:</b> z &gt; 0 exactly when p &gt; 0.5.</p>
<p>[[set:{"w":0.5,"b":-2,"x":1}|set w = 0.5, b = −2, offer $1]] [[set:{"x":4}|offer $4]] [[set:{"x":10}|offer $10]]</p>

<h2>What w and b each do</h2>
<p><b>Figure D</b> plots the neuron's answer for every offer. The offer where the curve reaches \\( \\T{threshold}{\\T{p}{p} = 0.5} \\) is the {{fifty|decision boundary}}, the dotted vertical line. It sits where z = 0, at \\( \\T{fifty}{\\T{x}{x} = -\\T{b}{b}/\\T{w}{w}} \\). With \\( \\T{w}{w} = 0.5,\\ \\T{b}{b} = -2 \\) it is \\( 2/0.5 = 4 \\), so $4.</p>
<ul>
<li><b>b slides that line left or right.</b> With a positive w, a more negative b pushes it right (a bigger offer is needed before the neuron leans accept) and a less negative b pulls it left.</li>
<li><b>w sets how steep the curve is</b> where it crosses: the bigger w is, the sharper the switch from reject to accept.</li>
</ul>
<p>Try these two and watch Figure D:</p>
<ol class="steps">
<li>Click [[set:{"w":0.5,"b":0}|no bias: b = 0]]. <b>Why does the neuron switch to accept at $0?</b> With b = 0, \\( \\T{z}{z = \\T{w}{w} \\cdot \\T{x}{x}} \\), so z is 0 only when the offer is $0. That makes the decision boundary \\( \\T{fifty}{-\\T{b}{b}/\\T{w}{w}} = 0 \\), which is $0. Every offer above $0 then gives \\( \\T{z}{z} > 0 \\), so p is above 0.5 and the neuron accepts it, even $1 (\\( \\T{z}{z} = 0.5 \\cdot 1 = 0.5 \\), so \\( \\T{p}{p} = 0.62 \\)). Only b can slide the decision boundary away from $0.</li>
<li>Click [[set:{"w":0,"b":-2}|no weight: w = 0]]. <b>Why is the curve flat?</b> With w = 0, \\( \\T{z}{z = 0 \\cdot \\T{x}{x} + \\T{b}{b} = \\T{b}{b}} \\), so z no longer depends on the offer. Then \\( \\T{p}{p} = \\T{sigmoid}{\\sigma}(-2) = 0.12 \\) for every offer: a 12% chance of accepting, whatever is offered. The neuron ignores the offer. There is also no decision boundary (Figure D's legend says "none"), because \\( \\T{fifty}{-\\T{b}{b}/\\T{w}{w}} \\) would divide by zero.</li>
</ol>

<h2>Many settings, the same decisions</h2>
<p>Suppose we want a responder that accepts a fair split: $5 or more, and rejects less. That is a fairness rule we chose (lesson 2 uses it as its labels), not the game-theory answer from the first section, which is to accept everything.</p>
<p>Many pairs of w and b make the neuron behave that way. Any \\( \\T{w}{w} > 0 \\) with \\( \\T{fifty}{-\\T{b}{b}/\\T{w}{w}} \\) above 4 and no more than 5 puts the decision boundary between $4 and $5 (the dotted line in Figure D), and training finds one of them. Try three:</p>
<p>[[set:{"w":0.5,"b":-2.25}|w = 0.5, b = −2.25]] puts the boundary at $4.50. [[set:{"w":2,"b":-9}|w = 2, b = −9]] puts it at $4.50 too, but switches more sharply. [[set:{"w":0.6,"b":-3}|w = 0.6, b = −3]] puts it at exactly $5, so the neuron is undecided at $5.</p>

<h2>Other activation functions</h2>
<p>Click a tile in <b>Figure B</b>: {{linear}}, sigmoid, {{tanh}}, {{relu}}. Only sigmoid's output is a probability.</p>
<p>With no activation, stacked layers collapse into one straight line. The squashing is what makes the curve "curvy", and what makes depth worth having.</p>

<h2>Going deep</h2>
<p>A {{hidden}} sits between input and output:</p>
<pre>INPUT     HIDDEN (3 nodes)      OUTPUT
          ┌─► (h1) ─┐
  (x) ────┼─► (h2) ─┼────────► (p)
          └─► (h3) ─┘
 3 w + 3 b            3 w + 1 b  = 10 parameters</pre>
<p>Every node does the same thing: a weighted sum, plus a bias, then an activation. Each node's output is an input to the next layer.</p>
`,
    },

    {
      id: 2,
      title: 'Training, one step by hand',
      start: { w: 0.1, b: 0, x: 8, act: 'sigmoid', eta: 0.1, tab: 'train' },
      tabs: ['table', 'train'],
      sliders: ['w', 'b', 'x', 'eta'],
      newTerms: ['y', 'label', 'error', 'loss', 'gradient', 'dldw', 'dldb', 'dldz', 'partial', 'eta', 'hyperparameter', 'update', 'descent', 'backprop', 'chain', 'dzdw', 'dzdb', 'step'],
      math: [
        { title: 'The target (label rule)', tex: '\\T{label}{\\T{y}{y} = \\begin{cases} 1 & \\T{x}{x} \\ge 5 \\\\ 0 & \\text{otherwise} \\end{cases}}', text: 'y = 1 if x >= 5 else 0', note: '' },
        { title: 'Error signal', tex: '\\T{error}{\\T{p}{p} - \\T{y}{y}}', text: 'error = p - y', note: '' },
        { title: 'Chain rule (weight)', tex: '\\T{chain}{\\T{dldw}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{w}{w}}} = \\T{dldz}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{z}{z}}}\\cdot\\T{dzdw}{\\dfrac{\\T{partial}{\\partial} \\T{z}{z}}{\\T{partial}{\\partial} \\T{w}{w}}} = (\\T{error}{\\T{p}{p} - \\T{y}{y}})\\cdot \\T{x}{x}}', text: 'dL/dw = dL/dz * dz/dw = (p - y) * x', note: '' },
        { title: 'Chain rule (bias)', tex: '\\T{chain}{\\T{dldb}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{b}{b}}} = \\T{dldz}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{z}{z}}}\\cdot\\T{dzdb}{\\dfrac{\\T{partial}{\\partial} \\T{z}{z}}{\\T{partial}{\\partial} \\T{b}{b}}} = (\\T{error}{\\T{p}{p} - \\T{y}{y}})\\cdot 1}', text: 'dL/db = dL/dz * dz/db = (p - y) * 1', note: '' },
        { title: 'Update rule (weight)', tex: '\\T{update}{\\T{w}{w} \\leftarrow \\T{w}{w} - \\T{eta}{\\eta}\\,\\T{dldw}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{w}{w}}}}', text: 'w <- w - eta * dL/dw', note: '' },
        { title: 'Update rule (bias)', tex: '\\T{update}{\\T{b}{b} \\leftarrow \\T{b}{b} - \\T{eta}{\\eta}\\,\\T{dldb}{\\dfrac{\\T{partial}{\\partial} \\T{loss}{L}}{\\T{partial}{\\partial} \\T{b}{b}}}}', text: 'b <- b - eta * dL/db', note: '' },
        { group: 'rules', branch: 'algebra', title: 'Subtracting a negative', tex: 'a - (-c) = a + c', text: 'a - (-c) = a + c', note: 'Two minuses make a plus. The update w <- w - eta * gradient adds to w when the gradient is negative: 0.1 - 0.1 * (-2.48) = 0.1 + 0.248.' },
        { title: 'Cross-entropy loss', tex: '\\T{loss}{L = -\\left[\\,\\T{y}{y} \\ln \\T{p}{p} + (1-\\T{y}{y})\\ln(1-\\T{p}{p})\\,\\right]}', text: 'L = -[y ln p + (1 - y) ln(1 - p)]', note: 'Lesson 16 explains it.' },
      ],
      reading: `
<h2>From sliders to arithmetic</h2>
<p>In lesson 1 you trained the neuron yourself, dragging w and b until the curve switched where you wanted. Training does the same thing by arithmetic, one example at a time.</p>

<h2>Four new pieces</h2>
<table class="work">
<tr><td>{{y|target y}}</td><td>The answer we want. Not a layer of the network: it is what the output p gets compared to. Here \\( \\T{y}{y} = 1 \\) (accept) if the offer is $5 or more, else \\( \\T{y}{y} = 0 \\). It is 0 or 1 because p is a probability and we are sure of the answer.</td></tr>
<tr><td>{{error|error signal}}</td><td>\\( \\T{error}{\\T{p}{p} - \\T{y}{y}} \\). Negative: p should have been higher. Positive: lower.</td></tr>
<tr><td>{{gradient}}</td><td>How the {{loss|loss L}} changes when a parameter is nudged. A direction and a size, <b>not the new value</b>.</td></tr>
<tr><td>{{eta|learning rate η}}</td><td>η is the Greek letter <b>eta</b> ("AY-tuh"; it is not an n). How big a step to take. We use 0.1. It is a {{hyperparameter}}: you choose it, and training does not change it. It joins the controls (Figure C) from this lesson on.</td></tr>
</table>
<p>The {{update|update rules}}, the whole of training for one neuron:</p>
\\[ \\T{update}{\\T{w}{w} \\leftarrow \\T{w}{w} - \\T{eta}{\\eta}\\,(\\T{error}{\\T{p}{p} - \\T{y}{y}})\\,\\T{x}{x}} \\qquad\\qquad \\T{update}{\\T{b}{b} \\leftarrow \\T{b}{b} - \\T{eta}{\\eta}\\,(\\T{error}{\\T{p}{p} - \\T{y}{y}})} \\]

<h2>Step 1: offer $8, target y = 1</h2>
<p>[[set:{"w":0.1,"b":0,"x":8,"eta":0.1,"tab":"train"}|set w = 0.1, b = 0, offer $8]] then press <b>1 step on this x</b> in the Train tab (Figure E) to check each line.</p>
<ol class="steps">
<li><b>Forward:</b> \\( \\T{z}{z} = 0.1\\cdot 8 + 0 = 0.80 \\), so \\( \\T{p}{p} = \\T{sigmoid}{\\sigma}(0.80) = 0.690 \\). It leans toward the target (accept) but isn't sure.</li>
<li><b>Error:</b> \\( \\T{error}{\\T{p}{p} - \\T{y}{y}} = 0.690 - 1 = -0.310 \\). Negative, so p should go up.</li>
<li><b>Gradients:</b> \\( \\T{dldw}{\\T{partial}{\\partial} \\T{loss}{L} / \\T{partial}{\\partial} \\T{w}{w}} = (\\T{error}{\\T{p}{p}-\\T{y}{y}})\\,\\T{x}{x} = -0.310 \\times 8 = −2.48 \\) and \\( \\T{dldb}{\\T{partial}{\\partial} \\T{loss}{L} / \\T{partial}{\\partial} \\T{b}{b}} = \\T{error}{\\T{p}{p} - \\T{y}{y}} = -0.310 \\).</li>
<li><b>Update:</b> \\( \\T{update}{\\T{w}{w} \\leftarrow 0.1 - 0.1 \\times (-2.48)} = \\) <b>0.348</b> and \\( \\T{update}{\\T{b}{b} \\leftarrow 0 - 0.1 \\times (-0.310)} = \\) <b>0.031</b>.</li>
<li><b>Check:</b> \\( \\T{p}{p}(\\$8) \\) went from 0.69 to 0.94.</li>
</ol>
<p class="callout"><b>Watch out:</b> −2.48 is the gradient, not the new weight. The new weight is the old one minus η times the gradient: 0.348. The gradient only says which way to push and how hard; η scales the push.</p>

<h2>Step 2: offer $2, target y = 0</h2>
<p>[[set:{"x":2}|now offer $2]] (keep the new w and b) and press <b>1 step on this x</b> again.</p>
<ol class="steps">
<li>\\( \\T{z}{z} = 0.348\\cdot 2 + 0.031 = 0.727 \\), so \\( \\T{p}{p} = 0.674 \\): it leans accept, against its target (reject).</li>
<li>Error: \\( \\T{error}{\\T{p}{p} - \\T{y}{y}} = +0.674 \\). Positive, so p should go down.</li>
<li>\\( \\T{update}{\\T{w}{w} \\leftarrow 0.348 - 0.1\\times(0.674\\times 2)} = \\) <b>0.213</b> and \\( \\T{update}{\\T{b}{b} \\leftarrow 0.031 - 0.1\\times 0.674} = \\) <b>−0.036</b>. The bias went negative on its own.</li>
<li>\\( \\T{p}{p}(\\$2) \\) went from 0.674 to 0.60.</li>
</ol>

<h2>Why multiply by x?</h2>
<p>z changes by x when w changes by 1, so \\( \\T{dzdw}{\\T{partial}{\\partial} \\T{z}{z}/\\T{partial}{\\partial} \\T{w}{w}} = \\T{x}{x} \\). A weight is blamed in proportion to the input it multiplied; an offer of $0 means w had no effect, so it gets no blame. A bias always adds 1:1 to z (\\( \\T{dzdb}{\\T{partial}{\\partial} \\T{z}{z}/\\T{partial}{\\partial} \\T{b}{b}} = 1 \\)), so its gradient is just the error.</p>

<h2>Backpropagation vs gradient descent</h2>
<p>Every step does both:</p>
<ul>
<li>{{backprop|Backpropagation}} <b>computes</b> the gradients. The error is measured at the output and passed backwards with the {{chain}}.</li>
<li>{{descent|Gradient descent}} <b>uses</b> them: it steps each parameter against its gradient.</li>
</ul>
<p>In a deep network, backpropagation is what does the heavy lifting: the chain runs back through every layer.</p>
<p>Why the error comes out as exactly \\( \\T{error}{\\T{p}{p} - \\T{y}{y}} \\) needs one derivative of the {{loss}}. That's lesson 16.</p>

<h2>You wrote the labels</h2>
<p>The neuron learns whatever the labels say. Your fair-split labels teach fairness. Reward it with the dollars it keeps instead, and the same arithmetic pushes it toward accepting everything, the equilibrium.</p>
`,
    },

    {
      id: 3,
      title: 'The training loop, as code',
      start: { w: 0.1, b: 0, x: 0, act: 'sigmoid', eta: 0.1, tab: 'code' },
      tabs: ['table', 'train', 'code'],
      sliders: ['w', 'b', 'x', 'eta'],
      newTerms: ['epoch', 'convergence', 'overshoot', 'margin'],
      math: [
        { title: 'The training loop', tex: '\\begin{aligned}&\\text{for each } \\T{epoch}{\\text{epoch}}:\\\\ &\\quad \\text{for } \\T{x}{x} = 0, 1, \\dots, 10:\\\\ &\\qquad \\T{update}{\\T{w}{w} \\leftarrow \\T{w}{w} - \\T{eta}{\\eta}\\,(\\T{error}{\\T{p}{p}-\\T{y}{y}})\\,\\T{x}{x}}\\\\ &\\qquad \\T{update}{\\T{b}{b} \\leftarrow \\T{b}{b} - \\T{eta}{\\eta}\\,(\\T{error}{\\T{p}{p}-\\T{y}{y}})}\\end{aligned}', text: 'for each epoch: for x in 0..10: w -= eta*(p-y)*x; b -= eta*(p-y)', note: '' },
        { title: 'Average loss', tex: '\\T{loss}{\\bar L = \\dfrac{1}{11}\\sum_{\\T{x}{x}=0}^{10} L(\\T{x}{x})}', text: 'average loss over the 11 offers', note: 'one number per epoch' },
        { title: 'Widest-margin boundary', tex: '\\T{margin}{x^{*}} = \\dfrac{4 + 5}{2} = 4.5', text: 'widest-margin boundary: halfway between $4 and $5', note: 'where it heads' },
      ],
      reading: `
<h2>From one step to a loop</h2>
<p>Lesson 2 did one {{step}} at a time. One pass over all 11 offers, $0 to $10, is an {{epoch}}. Training is just epochs, over and over.</p>
<p>Open the <b>Code</b> tab (Listing A). That is the whole program in Python. The stepper runs it one line at a time, shows every variable in a table, and moves the same w and b as the sliders, so the curve changes while it runs.</p>
<p>[[set:{"w":0.1,"b":0,"eta":0.1,"tab":"code"}|start over: w = 0.1, b = 0, η = 0.1]]</p>
<ul>
<li><b>Step line:</b> one line of code.</li>
<li><b>Finish example:</b> the rest of the current offer.</li>
<li><b>Finish epoch:</b> the rest of the 11 offers.</li>
<li><b>Run epochs:</b> as many as you type, at the speed you pick. "Instant" skips the animation.</li>
</ul>

<h2>Watch the loss fall</h2>
<p>From w = 0.1, b = 0 with η = 0.1:</p>
<table class="work">
<tr><th>epochs</th><th class="n">w</th><th class="n">b</th><th class="n">decision boundary</th><th class="n">loss</th></tr>
<tr><td>0</td><td class="n">0.10</td><td class="n">0.00</td><td class="n">$0.00</td><td class="n">0.577</td></tr>
<tr><td>100</td><td class="n">1.42</td><td class="n">−5.49</td><td class="n">$3.86</td><td class="n">0.126</td></tr>
<tr><td>147</td><td class="n"></td><td class="n"></td><td class="n">$4.00</td><td class="n"></td></tr>
<tr><td>10,000</td><td class="n">6.56</td><td class="n">−29.37</td><td class="n">$4.48</td><td class="n">0.007</td></tr>
</table>
<p>After 100 epochs, $4 is still accepted even though its label says reject. Epoch 147 is the first with all 11 decisions matching their labels.</p>

<h2>Where it ends up</h2>
<p>The decision boundary creeps toward <b>$4.50</b>, halfway between the last reject ($4) and the first accept ($5). That's the boundary farthest from both, the widest {{margin}}.</p>
<p>The loss never reaches exactly 0, so w and b keep growing. The curve gets steeper and steeper, approaching a plain <code>if x &gt;= 4.5: accept</code>. The sigmoid is a soft if-statement that training sharpens.</p>
<p>The decisions settle long before the numbers stop moving. That's what {{convergence}} looks like here.</p>

<h2>The learning rate</h2>
<p>[[set:{"w":0.1,"b":0,"eta":0.01,"tab":"code"}|η = 0.01]] slow: after 100 epochs the decision boundary is only at $2.95.</p>
<p>[[set:{"w":0.1,"b":0,"eta":1,"tab":"code"}|η = 1]] big steps: the loss jumps from 0.577 to 3.76 after the first epoch ({{overshoot|overshooting}}). By 1,000 epochs it's at $4.48 with a loss near 0.001.</p>
<p>For one neuron, a big η works out in the end. In big networks, too large an η can make training blow up, so picking η is a real decision.</p>
`,
    },
    {
      id: 4,
      mode: 'sampling',
      widget: 'bars',
      title: 'From scores to one word',
      start: { w: 0.5, b: -2, x: 8, T: 1 },
      sliders: ['w', 'b', 'x'],
      newTerms: ['softmax', 'sampling', 'readable', 'unreadable', 'greedy', 'level', 'sensitivity'],
      math: [
        { title: 'Four-word softmax', tex: '\\T{softmax}{\\T{p}{p_i} = \\dfrac{\\T{e}{e}^{\\T{z}{z_i}/T}}{\\sum_j \\T{e}{e}^{\\T{z}{z_j}/T}}}', text: 'p_i = exp(z_i / T) / sum_j exp(z_j / T)', note: 'At T = 0, no roll happens: the top score wins 100%.' },
        { title: 'Two-word special case', tex: '\\dfrac{\\T{e}{e}^{\\T{z}{z}}}{\\T{e}{e}^{\\T{z}{z}} + \\T{e}{e}^0} = \\dfrac{1}{1 + \\T{e}{e}^{-\\T{z}{z}}} = \\T{sigmoid}{\\sigma}(\\T{z}{z})', text: 'e^z / (e^z + 1) = 1 / (1 + e^(-z)) = sigma(z)', note: 'With only accept (score z) and reject (score 0), softmax is lesson 1\'s sigmoid.' },
        { group: 'rules', branch: 'algebra', title: 'Adding a constant changes nothing', tex: '\\dfrac{e^{z_i + c}}{\\sum_j e^{z_j + c}} = \\dfrac{e^c e^{z_i}}{e^c \\sum_j e^{z_j}} = \\dfrac{e^{z_i}}{\\sum_j e^{z_j}}', text: 'exp(z_i + c) / sum exp(z_j + c) = exp(z_i) / sum exp(z_j)', note: 'Adding the same constant c to every score multiplies numerator and denominator by e^c, which cancels. Lesson 11 uses this.' },
      ],
      reading: `
<h2>After the network finishes</h2>
<p>In lesson 2, training changed the weights {{w}} and bias {{b}}. From here on, <b>no weight or bias changes</b>: every {{sampling}} setting acts only on the finished {{logit|scores (logits)}}.</p>
<p>Use the same responder (\\(\\T{w}{w} = 0.5,\\ \\T{b}{b} = -2\\)), now scoring four possible next words for offer \\(\\T{x}{x}\\):</p>
<table class="work">
<tr><th>word</th><th>score (logit)</th><th>at $8</th><th>for the program</th></tr>
<tr><td class="ok"><b>accept</b></td><td class="n">z = w·x + b</td><td class="n">2</td><td>{{readable}}</td></tr>
<tr><td class="bad"><b>reject</b></td><td class="n">0</td><td class="n">0</td><td>{{readable}}</td></tr>
<tr><td class="unr"><b>maybe</b></td><td class="n">−1</td><td class="n">−1</td><td>{{unreadable}}</td></tr>
<tr><td class="unr"><b>well</b></td><td class="n">−2</td><td class="n">−2</td><td>{{unreadable}}</td></tr>
</table>
<p>A program waiting for "accept" or "reject" cannot use "maybe" or "well": they are {{unreadable|unreadable replies}}.</p>

<h2>A weighted die</h2>
<p>Think of a four-sided weighted die. {{softmax|Softmax}} turns the four scores into face sizes that add to 100%, and one roll picks the reply. When \\(T = 0\\) there is no roll at all: the highest score wins every time ({{greedy}}).</p>
<p>With only accept (score z) and reject (score 0), softmax gives \\(\\T{e}{e}^{\\T{z}{z}} / (\\T{e}{e}^{\\T{z}{z}} + 1) = \\T{sigmoid}{\\sigma}(\\T{z}{z})\\): the exact same probability as lesson 1's sigmoid.</p>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"w":0.5,"b":-2,"x":8}|at $8 (scores 2, 0, −1, −2)]], then press <b>Roll once</b> a few times. <b>Why does accept not win every roll?</b> Its score 2 turns into 83.1%, leaving 16.9% across the other three faces.</li>
<li>Click [[set:{"x":1}|offer $1]] then [[set:{"x":5}|offer $5]]. <b>What are the two questions we track across lessons 4 to 15?</b> First, {{level}}: how often it rejects overall (81.8% of readable replies at $1). Second, {{sensitivity}}: how much that drops when the offer rises to $5 (81.8% − 37.8% = 44.0 points).</li>
<li><b>What happens if we add +4 to every score?</b> Nothing changes in softmax, because a shared shift cancels out top and bottom (lesson 11 needs this).</li>
</ol>
<p class="callout"><b>In one sentence:</b> Softmax turns raw scores into a weighted die (matching lesson 1's sigmoid for two words), setting the baseline {{level}} and {{sensitivity}} before any sampling knob acts.</p>
`,
    },

    {
      id: 5,
      mode: 'sampling',
      widget: 'bars',
      title: 'Temperature',
      start: { w: 0.5, b: -2, x: 8, T: 1 },
      sliders: ['x', 'T'],
      newTerms: ['temperature'],
      math: [
        { title: 'Scaled scores inside softmax', tex: '\\T{softmax}{\\T{p}{p_i} = \\dfrac{\\T{e}{e}^{\\T{z}{z_i}/\\T{temperature}{T}}}{\\sum_j \\T{e}{e}^{\\T{z}{z_j}/\\T{temperature}{T}}}}', text: 'p_i = exp(z_i / T) / sum_j exp(z_j / T)', note: 'High T shrinks gaps between scores; low T stretches them.' },
        { title: 'Score gap between accept and reject', tex: '\\dfrac{\\T{z}{z} - 0}{\\T{temperature}{T}} = \\dfrac{\\T{z}{z}}{\\T{temperature}{T}}', text: '(z - 0) / T = z / T', note: 'Dividing by T shrinks or stretches how much accept beats reject.' },
      ],
      reading: `
<h2>Turn the temperature knob</h2>
<p>Think of heating a gas: when things are cold, everything settles into the lowest spot; when you turn up the heat, molecules bounce into places they rarely visit. {{temperature|Temperature T}} divides every score by \\(\\T{temperature}{T}\\) before the die is cut.</p>
<p>At $8 (scores 2, 0, −1, −2):</p>
<table class="work">
<tr><th>T</th><th class="n">accept</th><th class="n">reject</th><th class="n">maybe</th><th class="n">well</th></tr>
<tr><td class="n">0.5</td><td class="n">97.9%</td><td class="n">1.8%</td><td class="n">0.2%</td><td class="n">0.0%</td></tr>
<tr><td class="n">1</td><td class="n">83.1%</td><td class="n">11.2%</td><td class="n">4.1%</td><td class="n">1.5%</td></tr>
<tr><td class="n">2</td><td class="n">57.9%</td><td class="n">21.3%</td><td class="n">12.9%</td><td class="n">7.8%</td></tr>
</table>

<h2>What T does to Level and Sensitivity</h2>
<ul>
<li><b>{{level}}:</b> Higher \\(\\T{temperature}{T}\\) moves probability toward less likely words. At $8, "reject" is the underdog, so raising T from 0.5 to 2 lifts reject from 1.8% to 21.3%. At $1, where reject is the favourite, raising T pulls reject down toward the other words.</li>
<li><b>{{sensitivity}}:</b> Dividing by T shrinks the gap between accept and reject from \\(z / 0.5 = 2z\\) down to \\(z / 2\\). Sensitivity ($1 minus $5 reject share among readable replies) drops from <b>68.4</b> points at T = 0.5, to <b>44.0</b> at T = 1, to <b>24.1</b> at T = 2.</li>
</ul>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"x":8,"T":0.5}|$8, T = 0.5]] then [[set:{"x":8,"T":2}|$8, T = 2]]. <b>Why does reject climb when T rises here?</b> At $8 accept leads, so flattening the die gives underdog words (reject, maybe, well) a bigger slice.</li>
<li>Now click [[set:{"x":1,"T":0.5}|$1, T = 0.5]] then [[set:{"x":1,"T":2}|$1, T = 2]]. <b>Why does the same T = 2 push reject the other way at $1?</b> At $1 reject is the favourite, so flattening the die takes share away from it.</li>
<li>Look at the sensitivity number under Figure A at T = 0.5, 1, and 2. <b>Why does temperature always lower sensitivity as T grows?</b> Because dividing scores by T makes every offer look more alike, compressing the gap between $1 and $5 from 68.4 to 24.1 points.</li>
</ol>
<p class="callout"><b>In one sentence:</b> Raising {{temperature|temperature T}} shifts {{level}} away from whichever word was ahead (raising reject when it is the underdog) and always lowers {{sensitivity}} by shrinking score gaps.</p>
`,
    },

    {
      id: 6,
      mode: 'sampling',
      widget: 'bars',
      title: 'The tail, and top-k',
      start: { w: 0.5, b: -2, x: 8, T: 1, topK: 2 },
      sliders: ['x', 'topK'],
      newTerms: ['tail', 'topk'],
      math: [
        { title: 'Rescaling after a filter', tex: '\\tilde{p}_i = \\dfrac{\\T{p}{p_i}}{\\sum_{j \\in \\text{kept}} \\T{p}{p_j}}', text: 'p_tilde_i = p_i / sum_{j in kept} p_j', note: 'Crossed-out words get 0%; the kept words keep their exact ratio and sum to 100%.' },
      ],
      reading: `
<h2>Trimming the tail</h2>
<p>Real language models score tens of thousands of words, most with tiny chances. Those low-probability leftovers are {{tail}}. Think of a short-list on a menu: instead of letting oddball items stay on the die, you cross out everything below the top \\(\\T{topk}{k}\\) choices and rescale what remains to 100%.</p>
<p>{{topk|top-k}} keeps the \\(\\T{topk}{k}\\) highest-scoring words (\\(k = 0\\) turns the filter off). At $8 with \\(\\T{temperature}{T} = 1\\):</p>
<table class="work">
<tr><th>filter</th><th class="n">accept</th><th class="n">reject</th><th class="n">maybe</th><th class="n">well</th></tr>
<tr><td>none</td><td class="n">83.1%</td><td class="n">11.2%</td><td class="n">4.1%</td><td class="n">1.5%</td></tr>
<tr><td>top-k 2</td><td class="n">88.1%</td><td class="n">11.9%</td><td class="n">cut</td><td class="n">cut</td></tr>
</table>

<h2>Why k = 2 or higher often changes nothing between accept and reject</h2>
<p>Rescaling divides both kept probabilities by the same total (\\(0.831 + 0.112 = 0.943\\)), so their ratio stays \\(88.1 / 11.9 = 83.1 / 11.2\\). Because there are only two readable answers, any \\(k \\ge 2\\) keeps both accept and reject in the exact same ratio.</p>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"x":8,"topK":0}|top-k = 0 (off)]] then [[set:{"x":8,"topK":2}|top-k = 2]]. <b>Did reject among readable replies move?</b> No: both stay at 11.9%, because cutting "maybe" and "well" only removes unreadable replies.</li>
<li>Now drag top-k to [[set:{"x":8,"topK":1}|top-k = 1]]. <b>What happens at k = 1?</b> Only the single favourite survives (100% accept at $8, 100% reject at $1), which wipes out the minority answer.</li>
</ol>
<p class="small">Source: Fan et al., 2018 (top-k sampling).</p>
<p class="callout"><b>In one sentence:</b> {{topk|top-k}} cuts {{tail}} beyond the top k words, which lowers unreadable replies for k &ge; 2 while leaving {{level}} (among readable replies) and {{sensitivity}} unchanged unless k = 1.</p>
`,
    },

    {
      id: 7,
      mode: 'sampling',
      widget: 'bars',
      title: 'top-p',
      start: { w: 0.5, b: -2, x: 8, T: 1, topP: 0.95 },
      sliders: ['x', 'topP'],
      newTerms: ['topp'],
      math: [
        { title: 'Nucleus (top-p) rule', tex: '\\sum_{i = 1}^{m} \\T{p}{p_{(i)}} \\ge \\T{topp}{\\text{top-}p}', text: 'smallest m such that p_(1) + ... + p_(m) >= top-p', note: 'Sort words highest to lowest, keep adding until the total reaches top-p, cut the rest.' },
      ],
      reading: `
<h2>Fill a bucket up to p</h2>
<p>{{topk|top-k}} always keeps a fixed number of words. {{topp|top-p}} (also called nucleus sampling) adapts: sort the words from most likely to least, and add them to your bucket until the total probability reaches \\(\\T{topp}{\\text{top-}p}\\). Everything not in the bucket is crossed out. <b>Higher top-p keeps MORE of {{tail}}.</b></p>
<p>At $8 with \\(\\T{temperature}{T} = 1\\) (raw shares: 83.1%, 11.2%, 4.1%, 1.5%):</p>
<table class="work">
<tr><th>filter</th><th class="n">accept</th><th class="n">reject</th><th class="n">maybe</th><th class="n">well</th></tr>
<tr><td>none</td><td class="n">83.1%</td><td class="n">11.2%</td><td class="n">4.1%</td><td class="n">1.5%</td></tr>
<tr><td>top-p 0.95</td><td class="n">84.4%</td><td class="n">11.4%</td><td class="n">4.2%</td><td class="n">cut</td></tr>
<tr><td>top-p 0.8</td><td class="n">100.0%</td><td class="n">cut</td><td class="n">cut</td><td class="n">cut</td></tr>
</table>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"x":8,"topP":0.95}|top-p = 0.95]]. <b>Why does "maybe" survive while "well" is cut?</b> Accept + reject = 94.3% (under 95%), so the bucket needs "maybe" (total 98.5%) and stops before "well".</li>
<li>Click [[set:{"x":8,"topP":0.8}|top-p = 0.8]]. <b>Why does reject vanish here?</b> Accept alone is 83.1%, which already clears 80%, so the bucket closes after one word and accept becomes 100%.</li>
</ol>
<p class="small">Source: Holtzman et al., 2020 (nucleus / top-p sampling).</p>
<p class="callout"><b>In one sentence:</b> Higher {{topp|top-p}} keeps MORE of {{tail}}; tightening top-p below the favourite's own share cuts the minority answer too, shifting {{level}} and {{sensitivity}}.</p>
`,
    },

    {
      id: 8,
      mode: 'sampling',
      widget: 'bars',
      title: 'min-p, next to top-p',
      start: { w: 0.5, b: -2, x: 8, T: 1, topP: 1, minP: 0.1 },
      sliders: ['x', 'topP', 'minP'],
      newTerms: ['minp'],
      math: [
        { title: 'min-p cutoff rule', tex: '\\T{p}{p_i} \\ge \\T{minp}{m} \\cdot p_{\\max}', text: 'keep word i if p_i >= m * max_j(p_j)', note: 'Higher m raises the bar and cuts more words. Opposite direction to top-p.' },
      ],
      reading: `
<h2>A share of the leader</h2>
<p>Imagine an audition where anyone scoring less than 10% of the winner's score is sent home. {{minp|min-p}} sets a minimum bar relative to the top word: drop every word whose probability is below \\(\\T{minp}{m} \\cdot p_{\\max}\\). Watch the direction carefully:</p>
<ul>
<li><b>Higher {{topp|top-p}} keeps MORE of {{tail}}.</b></li>
<li><b>Higher {{minp|min-p}} removes MORE of {{tail}}.</b></li>
</ul>
<p>At $8 with \\(\\T{temperature}{T} = 1\\), here are all three filters side by side:</p>
<table class="work">
<tr><th>filter</th><th class="n">accept</th><th class="n">reject</th><th class="n">maybe</th><th class="n">well</th></tr>
<tr><td>none</td><td class="n">83.1%</td><td class="n">11.2%</td><td class="n">4.1%</td><td class="n">1.5%</td></tr>
<tr><td>top-k 2</td><td class="n">88.1%</td><td class="n">11.9%</td><td class="n">cut</td><td class="n">cut</td></tr>
<tr><td>top-p 0.95</td><td class="n">84.4%</td><td class="n">11.4%</td><td class="n">4.2%</td><td class="n">cut</td></tr>
<tr><td>top-p 0.8</td><td class="n">100.0%</td><td class="n">cut</td><td class="n">cut</td><td class="n">cut</td></tr>
<tr><td>min-p 0.1</td><td class="n">88.1%</td><td class="n">11.9%</td><td class="n">cut</td><td class="n">cut</td></tr>
<tr><td>min-p 0.2</td><td class="n">100.0%</td><td class="n">cut</td><td class="n">cut</td><td class="n">cut</td></tr>
</table>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"x":8,"topP":1,"minP":0.1}|min-p = 0.1]] then [[set:{"x":8,"topP":1,"minP":0.2}|min-p = 0.2]]. <b>Why is reject kept at 0.1 and cut at 0.2?</b> The top word is 83.1%. At 0.1, the bar is 8.31%, so reject (11.2%) clears it. At 0.2, the bar rises to 16.62%, cutting reject and leaving accept at 100%.</li>
<li>Click [[set:{"x":1,"topP":1,"minP":0.3}|$1 with min-p = 0.3]]. <b>Can a tail filter change sensitivity in this toy?</b> Yes: at $1 accept (12.9%) is under 30% of reject (57.9%), so min-p 0.3 cuts accept at $1 (100% reject) while keeping both at $5 (37.8% reject), raising sensitivity from 44.0 to 62.2 points.</li>
</ol>
<p class="small">Source: Nguyen et al., 2025 (min-p sampling).</p>
<p class="callout"><b>In one sentence:</b> {{topp|top-p}} and {{minp|min-p}} move in opposite directions as they rise, and whenever a tail filter cuts the minority answer at one offer more than another it changes both {{level}} and {{sensitivity}}.</p>
`,
    },

    {
      id: 9,
      mode: 'sampling',
      widget: 'order',
      title: 'The order of the steps',
      start: { T: 2, topP: 0.85, minP: 0.1 },
      sliders: ['T', 'topP', 'minP'],
      newTerms: ['step_order'],
      math: [
        {
          title: 'llama.cpp default sampler chain (temperature last)',
          tex: '\\begin{aligned}&\\text{penalties} \\to \\text{dry} \\to \\text{top\\_n\\_sigma} \\to \\T{topk}{\\text{top-}k} \\\\ &\\quad \\to \\text{typical-}p \\to \\T{topp}{\\text{top-}p} \\to \\T{minp}{\\text{min-}p} \\\\ &\\quad \\to \\text{xtc} \\to \\T{step_order}{\\T{temperature}{\\text{temperature}}}\\end{aligned}',
          text: 'penalties -> dry -> top_n_sigma -> top_k -> typical_p -> top_p -> min_p -> xtc -> temperature',
          note: 'Filters inspect T = 1 shares first; temperature rescales only the surviving words.',
        },
        {
          title: 'Temperature-first chain',
          tex: '\\T{step_order}{\\T{temperature}{\\text{temperature}}} \\to \\T{topp}{\\text{top-}p} \\to \\T{minp}{\\text{min-}p}',
          text: 'temperature -> top-p -> min-p',
          note: 'Scores are divided by T before top-p and min-p measure shares.',
        },
        {
          title: 'Leader ratio seen by min-p',
          tex: '\\dfrac{p_i(\\T{temperature}{T})}{p_{\\max}(\\T{temperature}{T})} = \\T{e}{e}^{(\\T{z}{z_i} - z_{\\max})/\\T{temperature}{T}} = \\left(\\dfrac{p_i(1)}{p_{\\max}(1)}\\right)^{1/\\T{temperature}{T}}',
          text: 'p_i(T) / p_max(T) = (p_i(1) / p_max(1))^(1 / T)',
          note: 'T > 1 boosts every underdog ratio toward 1 before min-p checks; T < 1 shrinks it.',
        },
        {
          title: 'Same survivors give the same probabilities',
          tex: '\\tilde{p}_i = \\dfrac{\\T{e}{e}^{\\T{z}{z_i}/\\T{temperature}{T}}}{\\sum_{j \\in S} \\T{e}{e}^{\\T{z}{z_j}/\\T{temperature}{T}}}',
          text: 'p_tilde_i = exp(z_i / T) / sum_{j in S} exp(z_j / T)',
          note: 'Both orders differ only when they keep a different surviving set S.',
        },
      ],
      reading: `
<h2>Does temperature run before or after the filters?</h2>
<p>Think of a kitchen sieve and a blender. If you sieve out the small berries first, blending what remains cannot bring them back. Once {{topp|top-p}} or {{minp|min-p}} crosses a word out, {{temperature}} running afterwards can only rescale the survivors; if temperature runs <b>first</b>, it reshapes the probabilities before the sieve measures them.</p>
<p>To make the difference easy to see, <b>Figure A</b> uses a fixed 7-word distribution (a separate toy example, not the $8 offer of the earlier lessons) (two {{readable|readable replies}} and five {{unreadable|unreadable}} tail words) and runs the exact same settings in both {{step_order|step orders}} side by side. At the starting settings (\\(\\T{temperature}{T} = 2.0\\), \\(\\T{topp}{\\text{top-}p} = 0.85\\), \\(\\T{minp}{\\text{min-}p} = 0.10\\)), the table gives each word's share at T = 1, then its final share with temperature <b>last</b> (llama.cpp's default) and temperature <b>first</b>:</p>
<table class="work">
<tr><th>word</th><th class="n">score</th><th class="n">T = 1</th><th class="n">last</th><th class="n">first</th></tr>
<tr><td class="ok"><b>accept</b></td><td class="n">3.0</td><td class="n">75.6%</td><td class="n">73.1%</td><td class="n">48.7%</td></tr>
<tr><td class="bad"><b>reject</b></td><td class="n">1.0</td><td class="n">10.2%</td><td class="n">26.9%</td><td class="n">17.9%</td></tr>
<tr><td class="unr"><b>maybe</b></td><td class="n">0.5</td><td class="n">6.2%</td><td class="n">cut</td><td class="n">14.0%</td></tr>
<tr><td class="unr"><b>depends</b></td><td class="n">0.0</td><td class="n">3.8%</td><td class="n">cut</td><td class="n">10.9%</td></tr>
<tr><td class="unr"><b>well</b></td><td class="n">−0.5</td><td class="n">2.3%</td><td class="n">cut</td><td class="n">8.5%</td></tr>
<tr><td class="unr"><b>wait</b></td><td class="n">−1.0</td><td class="n">1.4%</td><td class="n">cut</td><td class="n">cut</td></tr>
<tr><td class="unr"><b>hmm</b></td><td class="n">−2.0</td><td class="n">0.5%</td><td class="n">cut</td><td class="n">cut</td></tr>
</table>

<h2>Why the direction flips below T = 1</h2>
<ul>
<li><b>Above T = 1 (heating):</b> Running temperature first flattens <b>accept</b> from 75.6% down to 44.1% before filtering, so {{topp|top-p}} needs five words to reach 85% and {{minp|min-p}} sees larger ratios to the leader. <b>More words survive</b> when temperature runs first (5 vs 2 above). In the first two presets top-p alone does the cutting; the second preset (top-p off) is the one where min-p decides.</li>
<li><b>Below T = 1 (cooling):</b> Running temperature first sharpens <b>accept</b> to 97.2% (at \\(T = 0.5\\)) before filtering, so the filters cut almost everything at once. <b>Fewer words survive</b> when temperature runs first.</li>
<li><b>Same survivors, identical probabilities:</b> Rescaling keeps the ratios \\(\\T{e}{e}^{\\T{z}{z_i}/\\T{temperature}{T}}\\) among kept words intact, so the two columns differ when, and only when, a different set of words survives.</li>
</ul>

<h2>What real runtimes do</h2>
<ul>
<li><b>llama.cpp default chain:</b> <code>penalties -> dry -> top_n_sigma -> top_k -> typical_p -> top_p -> min_p -> xtc -> temperature</code> (<b>temperature last</b>).<br><span class="small">Source: <code>common/common.h</code>, <code>common_params_sampling::samplers</code>, fetched 2026-12-10 from <code>github.com/ggml-org/llama.cpp</code> (<code>master</code>).</span></li>
<li><b>Ollama (newer built-in engine):</b> <code>top_k -> temperature -> softmax -> top_p -> min_p</code>, then one token is drawn (<b>temperature before top-p and min-p</b>; at temperature 0 it just takes the highest score).<br><span class="small">Source: <code>sample/samplers.go</code>, <code>(*Sampler).sample</code>, <code>github.com/ollama/ollama</code>, read in release 0.9.0 and identical in v0.13.0 (checked 2026-12-10). Newer releases were not read.</span></li>
<li><b>Ollama (older llama.cpp-based runner):</b> <i>not yet checked: look at <code>llama/llama.cpp</code> in <code>github.com/ollama/ollama</code></i>.</li>
<li><b>Other runtimes (vLLM, Hugging Face transformers, hosted APIs):</b> <i>not yet checked: look at the sampler or logits-processor pipeline file in that runtime's source</i>.</li>
</ul>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"T":2,"topP":0.85,"minP":0.1}|T = 2.0, top-p = 0.85, min-p = 0.10]]. <b>Why do 5 words survive on the right and only 2 on the left?</b> At T = 1 (Figure C), accept + reject already total 85.9%, so top-p closes the bucket after 2 words before T = 2 runs. When T = 2 runs first, accept + reject total only 60.3%, so maybe, depends, and well enter the bucket too (raising {{unreadable}} share from 0.0% to 33.3%).</li>
<li>Click [[set:{"T":2,"topP":1,"minP":0.16}|T = 2.0, top-p = 1.00, min-p = 0.16]]. <b>Can step order cut "reject" itself?</b> Yes: at T = 1, reject is 13.5% of accept (below 16%), so temperature-last cuts reject and leaves 100.0% accept. When T = 2 runs first, ratios take a square root (reject rises to 36.8% of accept, well to 17.4%), and 5 words survive.</li>
<li>Click [[set:{"T":0.5,"topP":0.9,"minP":0.06}|T = 0.5, top-p = 0.90, min-p = 0.06]]. <b>Why does the survival count flip when T &lt; 1?</b> Cooling first concentrates 97.2% on accept before filtering, so temperature-first keeps only 1 word (100.0% accept), while temperature-last lets 3 words pass at T = 1 and then cools them to 97.6%, 1.8%, and 0.7%.</li>
<li>Click [[set:{"T":1,"topP":0.85,"minP":0.1}|T = 1.0, top-p = 0.85, min-p = 0.10]]. <b>When do both columns match?</b> At T = 1 (or whenever both orders keep the exact same surviving words), both columns produce identical percentages.</li>
</ol>
<p class="callout"><b>In one sentence:</b> Because filters cross words out permanently, running {{temperature}} before {{topp|top-p}} and {{minp|min-p}} keeps more of {{tail}} when T &gt; 1 and less of it when T &lt; 1 than llama.cpp's temperature-last chain, shifting {{level}} and the unreadable shares.</p>
`,
    },

    {
      id: 10,
      mode: 'sampling',
      widget: 'window',
      title: 'Which words count (repeat_last_n)',
      start: { w: 0.5, b: -2, x: 8, T: 1, repeatLastN: 6, repeatPenalty: 1.5, shift: 4 },
      sliders: ['x', 'repeatLastN'],
      newTerms: ['token', 'repeat_last_n'],
      math: [
        { title: 'Recent token window', tex: '\\text{window} = \\text{last } \\T{repeat_last_n}{N} \\text{ tokens}', text: 'window = last repeat_last_n tokens (0 turns all three penalties off)', note: 'Tokens older than N steps back receive zero penalty.' },
      ],
      reading: `
<h2>What is inside the window?</h2>
<p>Lessons 10 to 12 introduce four repetition settings: <b>repeat_penalty</b> (&theta;, 1 = off), <b>frequency_penalty</b> (0 = off), <b>presence_penalty</b> (0 = off), and {{repeat_last_n}} (how many recent {{token|tokens}} they look at; 0 turns all three off).</p>
<p>Penalties count <b>tokens</b> (pieces of text), not whole words: the same word with a capital letter or a leading quote mark is usually a different token. Our toy treats each word as one token.</p>
<p>In some llama.cpp-based runners, the instructions count inside the window too, and instructions that say "Answer accept or reject" contain both answer words.</p>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"repeatLastN":6}|last_n = 6]] (the JSON reply start <code>{"answer":"</code>). <b>Which words are inside the window?</b> Only the 6 JSON tokens, where quote mark <code>"</code> already repeats 3 times; "accept" and "reject" sit outside the window and get no penalty.</li>
<li>Drag to [[set:{"repeatLastN":11}|last_n = 11]] then [[set:{"repeatLastN":13}|last_n = 13]]. <b>What happens as the window reaches the instructions?</b> At 11, "reject" enters the window alone (punished in Figure C); at 13, both "accept" and "reject" are inside.</li>
<li>Set [[set:{"repeatLastN":0}|last_n = 0]]. <b>Why do the probabilities snap back to baseline?</b> Setting repeat_last_n to 0 empties the window and turns all three penalties off.</li>
</ol>
<p class="callout"><b>In one sentence:</b> {{repeat_last_n}} decides which recent {{token|tokens}} (including prompt instructions and JSON punctuation) get penalised, which controls whether {{level}} and {{sensitivity}} move in lessons 11 and 12.</p>
`,
    },

    {
      id: 11,
      mode: 'sampling',
      widget: 'bars',
      title: 'repeat_penalty',
      start: { w: 0.5, b: -2, x: 1, T: 1, repeatPenalty: 1.5, shift: 4, useCounts: true, countsMode: 'equal' },
      sliders: ['x', 'repeatPenalty'],
      switches: ['shift'],
      newTerms: ['repeat_penalty', 'score_shift'],
      math: [
        { title: 'repeat_penalty rule (for tokens in window)', tex: 'z\'_i = \\begin{cases} z_i / \\T{repeat_penalty}{\\theta} & z_i > 0 \\\\ z_i \\cdot \\T{repeat_penalty}{\\theta} & z_i \\le 0 \\end{cases}', text: 'if z_i > 0: z_i / theta; else: z_i * theta', note: 'Only tokens inside repeat_last_n change. Positive scores shrink toward 0; negative scores grow more negative.' },
        { title: 'Positive-score gap after dividing', tex: '\\dfrac{\\T{z}{z_1} - \\T{z}{z_2}}{\\T{repeat_penalty}{\\theta}}', text: '(z_1 - z_2) / theta', note: 'On two positive scores, dividing by theta acts like temperature on seen words alone.' },
      ],
      reading: `
<h2>Two rules depending on sign</h2>
<p>Think of putting a tax on words you already used so fresh words get a turn. {{repeat_penalty|repeat_penalty (&theta;)}} looks at tokens inside {{repeat_last_n}}: if a score is above 0, divide by \\(\\T{repeat_penalty}{\\theta}\\); otherwise multiply by \\(\\T{repeat_penalty}{\\theta}\\) (\\(\\theta = 1\\) is off).</p>
<p>In real language models, leading candidate scores are usually positive. For lessons 11 and 12 we openly add a {{score_shift|+4 shift}} to every score (by lesson 4, adding +4 changes no probability until a penalty divides). Here <b>accept</b> and <b>reject</b> each appeared once in the window; <b>maybe</b> and <b>well</b> never did. T = 1, no filters:</p>
<table class="work">
<tr><th>offer, setting</th><th class="n">accept</th><th class="n">reject</th><th class="n">maybe</th><th class="n">well</th><th class="n">unreadable</th><th class="n">reject readable</th></tr>
<tr><td>$1, none</td><td class="n">12.9%</td><td class="n">57.9%</td><td class="n">21.3%</td><td class="n">7.8%</td><td class="n">29.1%</td><td class="n">81.8%</td></tr>
<tr><td>$5, none</td><td class="n">52.3%</td><td class="n">31.7%</td><td class="n">11.7%</td><td class="n">4.3%</td><td class="n">16.0%</td><td class="n">37.8%</td></tr>
<tr><td>$1, repeat 1.5</td><td class="n">11.2%</td><td class="n">30.5%</td><td class="n">42.6%</td><td class="n">15.7%</td><td class="n">58.3%</td><td class="n">73.1%</td></tr>
<tr><td>$5, repeat 1.5</td><td class="n">32.4%</td><td class="n">23.2%</td><td class="n">32.4%</td><td class="n">11.9%</td><td class="n">44.3%</td><td class="n">41.7%</td></tr>
</table>
<p>Two things happen: unseen words ("maybe", "well") surge, so more replies are unreadable; and dividing positive answer scores by &theta; shrinks the gap between them, cutting {{sensitivity}} from <b>44.0</b> points to <b>31.4</b> points.</p>
<p class="callout"><b>Watch out:</b> The direction depends on the signs of the scores! Flip the {{score_shift|shift switch}} to <b>no shift</b>: at $1 accept scores −1.5 (negative), so repeat 1.5 multiplies it to −2.25 while reject stays 0, which <b>raises</b> sensitivity from 44.0 to <b>48.7</b> points.</p>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"x":1,"repeatPenalty":1.5,"shift":4}|$1, repeat 1.5, +4 shift]] then [[set:{"x":5,"repeatPenalty":1.5,"shift":4}|$5, repeat 1.5, +4 shift]]. <b>Why does sensitivity drop from 44.0 to 31.4?</b> With +4 shift, both accept and reject are positive and get divided by 1.5, flattening them like a mini-temperature.</li>
<li>Click [[set:{"x":1,"repeatPenalty":1.5,"shift":0}|no shift at $1 (repeat 1.5)]]. <b>Why did sensitivity jump to 48.7 instead?</b> Because negative −1.5 was multiplied by 1.5 to −2.25 while 0 stayed 0, widening the gap at $1.</li>
</ol>
<p class="small">Source: Keskar et al., 2019 (repetition penalty; the multiply rule for scores at or below 0 is llama.cpp's, not the paper's).</p>
<p class="callout"><b>In one sentence:</b> {{repeat_penalty|repeat_penalty}} pushes {{level}} toward unseen (often unreadable) words and alters {{sensitivity}} by shrinking positive score gaps or stretching negative ones.</p>
`,
    },

    {
      id: 12,
      mode: 'sampling',
      widget: 'bars',
      title: 'presence_penalty and frequency_penalty',
      start: { w: 0.5, b: -2, x: 1, T: 1, presPenalty: 1.5, freqPenalty: 0, shift: 4, useCounts: true, countsMode: 'equal' },
      sliders: ['x', 'presPenalty', 'freqPenalty'],
      switches: ['countsMode'],
      newTerms: ['presence_penalty', 'frequency_penalty'],
      math: [
        { title: 'Additive penalties (after repeat_penalty)', tex: 'z\'\'_i = z\'_i - \\T{frequency_penalty}{\\alpha_f}\\,c_i - \\T{presence_penalty}{\\alpha_p}\\,\\mathbf{1}[c_i > 0]', text: 'z\'\'_i = z\'_i - alpha_f * count_i - alpha_p * (count_i > 0)', note: 'Subtracting the same amount from both answer words leaves the gap between them unchanged.' },
      ],
      reading: `
<h2>Subtract instead of divide</h2>
<p>Think of a flat cover charge instead of a percentage tax. Applied after {{repeat_penalty|repeat_penalty}}, {{frequency_penalty}} subtracts \\(\\T{frequency_penalty}{\\alpha_f}\\) times how often the token appeared in the window, and {{presence_penalty}} subtracts \\(\\T{presence_penalty}{\\alpha_p}\\) once if it appeared at all.</p>
<p>Keep the +4 shift, T = 1, and accept and reject seen once each:</p>
<table class="work">
<tr><th>offer, setting</th><th class="n">accept</th><th class="n">reject</th><th class="n">maybe</th><th class="n">well</th><th class="n">unreadable</th><th class="n">reject readable</th></tr>
<tr><td>$1, presence 1.5</td><td class="n">6.4%</td><td class="n">28.7%</td><td class="n">47.4%</td><td class="n">17.4%</td><td class="n">64.8%</td><td class="n">81.8%</td></tr>
<tr><td>$5, presence 1.5</td><td class="n">33.6%</td><td class="n">20.4%</td><td class="n">33.6%</td><td class="n">12.4%</td><td class="n">46.0%</td><td class="n">37.8%</td></tr>
</table>
<p>Unreadable replies surge (64.8% at $1), yet <b>{{sensitivity}} stays 44.0 points</b> (81.8% − 37.8%). Why? Subtracting 1.5 from both accept and reject shifts them together, leaving the gap between them untouched.</p>
<p class="callout"><b>Watch out:</b> When accept and reject appeared a <b>different</b> number of times in the window, {{frequency_penalty}} hits the more-repeated word harder and tilts the choice. Flip <b>Recent counts</b> in Figure B to <b>accept 1x, reject 3x</b> and raise &alpha;_f.</p>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"x":1,"presPenalty":1.5,"freqPenalty":0,"countsMode":"equal"}|$1, presence 1.5]] then [[set:{"x":5,"presPenalty":1.5,"freqPenalty":0,"countsMode":"equal"}|$5, presence 1.5]]. <b>Why did sensitivity stay 44.0 points even though unreadable replies doubled?</b> Both accept and reject lost 1.5, so their relative odds stayed 81.8% and 37.8%.</li>
<li>Click [[set:{"x":5,"presPenalty":0,"freqPenalty":0.5,"countsMode":"unequal"}|accept 1x, reject 3x with α_f = 0.5]]. <b>Why does reject drop here when presence_penalty left it alone?</b> Frequency penalty multiplies by count (reject loses 1.5 while accept loses 0.5), tilting {{level}} away from whichever word appeared more often.</li>
</ol>
<p class="callout"><b>In one sentence:</b> Equal subtraction leaves {{sensitivity}} alone while boosting unreadable replies, whereas unequal counts let {{frequency_penalty}} tilt {{level}} against the more-repeated word.</p>
`,
    },

    {
      id: 13,
      mode: 'sampling',
      widget: 'unreadable',
      title: 'Unreadable replies and the rejection rate',
      start: { x: 1, unr1: 40, unr5: 0 },
      sliders: ['x', 'unr1', 'unr5'],
      newTerms: ['rejection_rate', 'missing_range'],
      math: [
        { title: 'Observed rejection rate', tex: '\\T{rejection_rate}{\\text{reject rate}} = \\dfrac{\\text{reject}}{\\text{accept} + \\text{reject}}', text: 'reject rate = reject / (accept + reject)', note: 'Unreadable replies drop out of both top and bottom.' },
        { title: 'True-rate bounds across all N replies', tex: '\\dfrac{\\text{reject}}{N} \\le \\text{true rate} \\le \\dfrac{\\text{reject} + \\T{unreadable}{\\text{unreadable}}}{N}', text: 'reject / N <= true rate <= (reject + unreadable) / N', note: 'Worked case (12 reject, 48 accept, 40 unreadable): observed 20.0%, true bounds 12% to 52%.' },
      ],
      reading: `
<h2>What gets left out of the denominator</h2>
<p>Suppose a poll asks 100 voters, 40 refuse to answer, 12 say no, and 48 say yes. Counting only the 60 answers gives 12 / 60 = <b>20.0%</b>. If those 40 missing answers had come in, the true share across all 100 could be anywhere from <b>12%</b> (all 40 were yes) to <b>52%</b> (all 40 were no). That band is the {{missing_range}}.</p>
<p>The {{rejection_rate}} only counts {{readable|readable replies}}. Whenever {{unreadable|unreadable replies}} rise, observed numbers can mislead.</p>

<h2>How unreadable replies can fake a sensitivity drop</h2>
<p>Suppose at $1 the model would reject 80 of 100 and at $5 reject 40 of 100: true gap <b>40.0</b> points. Now suppose 40 of the $1 rejections turn unreadable while nothing changes at $5. At $1 you see 40 rejects out of 60 readable = <b>66.7%</b>, so the measured gap reads 66.7% − 40.0% = <b>26.7</b> points even though the model's leanings never changed. (This is possible whenever unreadable replies hit one offer harder than another; it does not always happen.)</p>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"unr1":0,"unr5":0}|0 unreadable at both offers]]. <b>What is the baseline gap?</b> 80.0% − 40.0% = 40.0 points.</li>
<li>Click [[set:{"unr1":40,"unr5":0}|40 $1 rejects become unreadable]]. <b>Why did sensitivity drop to 26.7 points without changing any weight?</b> Losing 40 rejects from $1 shrinks the denominator to 60, pulling observed $1 reject share down to 66.7%.</li>
</ol>
<p class="callout"><b>In one sentence:</b> Dropping {{unreadable|unreadable replies}} widens the {{missing_range}} and can shift both observed {{level}} and measured {{sensitivity}} even when the model's real preferences did not move.</p>
`,
    },

    {
      id: 14,
      mode: 'sampling',
      widget: 'verify',
      title: 'Did the setting arrive?',
      start: { x: 8, T: 0, runner: 'ignore', testTarget: 'topP' },
      sliders: ['x', 'T'],
      switches: ['runner', 'testTarget'],
      newTerms: ['plumbing_check', 'seed'],
      math: [
        { title: 'Why tail filters are invisible at T = 0', tex: '\\T{temperature}{T} = 0 \\implies p_{\\text{top}} = 1 \\ge \\text{any } \\T{topp}{\\text{top-}p}', text: 'at T = 0, top word already has 100%, so top-k, top-p and min-p keep it', note: 'Test tail filters with T > 0, a fixed seed, and many prompts.' },
      ],
      reading: `
<h2>Check the plumbing before trusting the result</h2>
<p>A runner or wrapper can accept a setting name without error and silently ignore it. Before claiming a setting had no effect on {{level}} or {{sensitivity}}, run a {{plumbing_check}}:</p>
<ul>
<li><b>One knob at a time:</b> same instructions, setting off vs very strong.</li>
<li><b>Penalties can run at T = 0:</b> use a task that forces repeated words and crank <code>repeat_penalty</code> high enough to flip the top word.</li>
<li><b>Tail filters need T &gt; 0:</b> {{topk|top-k}}, {{topp|top-p}}, and {{minp|min-p}} do nothing when \\(\\T{temperature}{T} = 0\\) because greedy choice already picks 100% of the top word. Test tail filters with \\(T > 0\\), a {{seed}}, and many different prompts.</li>
</ul>
<p>Identical replies every time are a warning sign: a run cannot tell you a setting does nothing until you know it arrived.</p>

<h2>Try these</h2>
<ol class="steps">
<li>Start at [[set:{"T":0,"runner":"honour","testTarget":"topP"}|T = 0, applies setting, top-p = 0.5]]. <b>Why is every row still "identical" even when the program applies top-p?</b> At T = 0 greedy choice already puts 100% on one word, so top-p cuts nothing.</li>
<li>Raise to [[set:{"T":1,"runner":"honour","testTarget":"topP"}|T = 1, applies setting, top-p = 0.5]], then switch to [[set:{"T":1,"runner":"ignore","testTarget":"topP"}|silently ignores]]. <b>How do you tell an ignored knob from T = 0?</b> With T &gt; 0, a working top-p changes the outputs across offers; an ignored one leaves every row identical.</li>
<li>Switch to [[set:{"T":0,"runner":"honour","testTarget":"repeatPenalty"}|T = 0, repeat_penalty = 3.0]]. <b>Why can repeat_penalty still change a T = 0 run?</b> Because it edits scores before the top word is chosen.</li>
</ol>
<p class="callout"><b>In one sentence:</b> Run a {{plumbing_check}} (penalties at T = 0 on repeats; tail filters at T &gt; 0 with a {{seed}}) before blaming {{level}} or {{sensitivity}} on the model.</p>
`,
    },

    {
      id: 15,
      mode: 'sampling',
      widget: 'odds',
      title: 'Odds ratios, and putting it together',
      start: { x: 4, baseP: 50, oddsRatio: 2 },
      sliders: ['x', 'baseP', 'oddsRatio'],
      newTerms: ['odds', 'odds_ratio'],
      math: [
        { title: 'Odds from probability', tex: '\\T{odds}{\\text{odds}} = \\dfrac{\\T{p}{p}}{1 - \\T{p}{p}}, \\qquad \\T{p}{p} = \\dfrac{\\T{odds}{\\text{odds}}}{1 + \\T{odds}{\\text{odds}}}', text: 'odds = p / (1 - p); p = odds / (1 + odds)', note: '50% -> odds 1. Odds 2 -> 66.7%. Odds 0.5 -> 33.3%.' },
        { title: 'Odds ratio', tex: '\\T{odds_ratio}{\\text{OR}} = \\dfrac{\\text{odds}_{\\text{after}}}{\\text{odds}_{\\text{before}}}', text: 'OR = odds_after / odds_before', note: 'OR < 1 lowers the reject share; OR > 1 raises it. Describes an association, not a mechanism.' },
      ],
      reading: `
<h2>Odds and odds ratios</h2>
<p>Studies often report a setting's effect as an {{odds_ratio}} instead of percentage points. Think of betting odds: {{odds}} are \\(p / (1 - p)\\). At 50%, odds are \\(0.5 / 0.5 = 1\\).</p>
<p>Multiplying odds by <b>OR = 2</b> gives odds 2, which is \\(2 / 3 = \\mathbf{66.7\\%}\\). Multiplying by <b>OR = 0.5</b> gives odds 0.5, which is \\(0.5 / 1.5 = \\mathbf{33.3\\%}\\). Below 1 lowers the share; above 1 raises it. Remember: an odds ratio describes an association in outputs, not the mechanism inside the sampler.</p>

<h2>Try these</h2>
<ol class="steps">
<li>Click [[set:{"baseP":50,"oddsRatio":2}|base 50%, OR = 2]] then [[set:{"baseP":50,"oddsRatio":0.5}|base 50%, OR = 0.5]]. <b>Why does OR = 2 add 16.7 points while OR = 0.5 subtracts 16.7 points here?</b> From 50% (odds 1), doubling and halving are symmetric; drag base p to 20% and notice percentage-point steps shrink near 0% and 100%.</li>
</ol>
<p class="callout"><b>In one sentence:</b> An {{odds_ratio}} summarizes how {{level}} moved (below 1 down, above 1 up), while lessons 4 to 14 explain the actual mechanisms.</p>

<h2>Putting it together</h2>
<table class="work">
<tr><th>question</th><th>what moves it (and where it came from)</th></tr>
<tr><td><b>{{level}}</b><br><span class="small">Why does reject frequency change?</span></td><td>{{temperature|Temperature}} lifts the underdog and pulls down the favourite (L5). Tail filters cut low-probability words, shifting share if they cut a readable word (L6-8), and {{step_order}} decides whether filters or temperature act first (L9). Penalties inside {{repeat_last_n}} (L10) push probability toward unseen words (L11-12), while {{frequency_penalty}} tilts against whichever word repeated more (L12). Dropped {{unreadable|unreadable replies}} bias the denominator (L13); an {{odds_ratio}} summarizes the shift (L15) once a {{plumbing_check}} confirms the knob arrived (L14).</td></tr>
<tr><td><b>{{sensitivity}}</b><br><span class="small">Why does the $1 minus $5 gap change?</span></td><td>{{temperature|Temperature}} divides score gaps by T, dropping sensitivity from 68.4 to 24.1 pts as T rises (L5). Tail filters shift sensitivity whenever they cut the minority answer at one offer and not another, such as min-p 0.3 jumping from 44.0 to 62.2 pts (L6-8). {{repeat_penalty|repeat_penalty}} inside {{repeat_last_n}} (L10) shrinks positive gaps (44.0 to 31.4 pts) or widens negative ones (to 48.7 pts) depending on score sign (L11). Differential {{unreadable|unreadable replies}} can fake a drop, e.g. 40.0 to 26.7 pts (L13).</td></tr>
</table>

<h2>Sources</h2>
<ul>
<li>Fan et al., 2018 (top-k sampling).</li>
<li>Holtzman et al., 2020 (nucleus / top-p sampling).</li>
<li>Nguyen et al., 2025 (min-p sampling).</li>
<li>Keskar et al., 2019 (repetition penalty; the multiply rule for scores at or below 0 is llama.cpp's, not the paper's).</li>
<li>Ollama <code>sample/samplers.go</code> (<code>(*Sampler).sample</code>, <code>github.com/ollama/ollama</code>, release 0.9.0 and v0.13.0, checked 2026-12-10: top_k, temperature, softmax, top_p, min_p).</li>
<li>llama.cpp <code>common/common.h</code> (<code>common_params_sampling::samplers</code>, <code>github.com/ggml-org/llama.cpp</code>, <code>master</code>, fetched 2026-12-10: default sampler chain order).</li>
</ul>
`,
    },
  ];

  if (typeof module !== 'undefined' && module.exports) module.exports = { LESSONS };
  else root.LESSONS = LESSONS;
})(typeof window !== 'undefined' ? window : globalThis);
