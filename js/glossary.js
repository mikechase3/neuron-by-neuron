// Every term and symbol the lessons use. One source: hover callouts, the "new terms" list and the
// glossary drawer all read this. lesson = where it is introduced.
// aka: other names people search for (shown nowhere; only the Glossary search reads it).
// kind: 'symbol' marks a variable or mathematical symbol (listed apart from the words). A symbol has
//   sym (what is drawn), name (what it is called), and optionally sort (where it files alphabetically).
(function (root) {
  'use strict';
  const GLOSSARY = {
    ultimatum: { label: 'Ultimatum Game', lesson: 1, def: 'A proposer splits a $10 pot and offers the responder x dollars. Accept: the responder gets x, the proposer the rest. Reject: both get $0.' },
    equilibrium: { label: 'equilibrium (subgame-perfect)', lesson: 1, def: 'The game-theory answer for a purely self-interested responder: accept any offer above $0, because something beats nothing. Real people reject unfair offers.' },
    fairness: { label: 'inequity aversion', lesson: 1, aka: 'fairness, fair split, fairness norm', def: 'Disliking unequal outcomes enough to give something up to avoid them. It is why people reject low offers in the Ultimatum Game: they give up a sure dollar to turn down an unfair split. The fair-split rule used as the labels in lesson 2 stands in for it.' },
    neuron: { label: 'neuron (node)', lesson: 1, def: 'One unit: multiplies each input by a weight, adds a bias, then applies an activation function.' },
    input: { label: 'input', lesson: 1, def: 'What the neuron is given: here the offer x, $0 to $10. Training never changes it.' },
    x: { kind: 'symbol', sym: 'x', name: 'input (the offer)', label: 'x', lesson: 1, def: 'The input: the offer to the responder, in dollars out of a $10 pot. You choose it; training never changes it.' },
    w: { kind: 'symbol', sym: 'w', name: 'weight', label: 'weight w', lesson: 1, def: 'The number the input is multiplied by. Sets how steep the curve is where it switches from reject to accept: the bigger its size (ignoring the sign), the sharper the switch. Can be negative, which flips the curve: a bigger offer then makes the neuron less likely to accept. Trained.' },
    b: { kind: 'symbol', sym: 'b', name: 'bias', label: 'bias b', lesson: 1, def: 'A constant added to the weighted sum. It slides the switch point left or right: with w fixed, the decision boundary is at x = −b / w, so with a positive w a more negative b needs a bigger offer before the neuron leans accept. Trained, like w.' },
    parameters: { label: 'parameters', lesson: 1, def: 'All the weights and biases: the numbers training changes. This neuron has 2. A "7B" language model has about 7 billion.' },
    init: { label: 'initialization', lesson: 1, def: 'Before training, weights and biases start as small random numbers. Training then nudges them.' },
    z: { aka: 'pre-activation, score', kind: 'symbol', sym: 'z', name: 'weighted sum', label: 'weighted sum z', lesson: 1, def: 'z = w·x + b, the score before the activation (the "pre-activation"). At the output layer of a language model this raw score is called a logit.' },
    logit: { label: 'logit', lesson: 1, def: 'The raw score at a network\'s output, before it becomes a probability. A language model produces one logit per word in its vocabulary.' },
    activation: { label: 'activation function', lesson: 1, def: 'The function each node applies to its z: a(z). Written generically as a(z), f(z) or φ(z); sigmoid has its own symbol σ; tanh and ReLU go by name.' },
    sigmoid: { label: 'sigmoid σ', lesson: 1, def: 'σ(z) = 1 / (1 + e^(−z)). Squashes any z into 0 to 1. σ(0) = 0.5; large positive z gives about 1; large negative z about 0.' },
    e: { label: 'e', lesson: 1, def: 'Euler\'s number, about 2.718. e^(−z) means 1 / e^z.' },
    negexp: { label: 'negative exponent', lesson: 1, aka: 'flip, reciprocal, one over', def: 'Flip it: a^(−n) = 1 / a^n. 4^(−2) = 1/16, e^(−3) = 1/e³ ≈ 0.05. Not the same as a fraction exponent: a^(1/n) is the nth root, 16^(1/2) = 4.' },
    p: { aka: 'probability, output, activation, P(accept)', kind: 'symbol', sym: 'p', name: 'output probability σ(z)', label: 'p = σ(z)', lesson: 1, def: 'The neuron\'s output after sigmoid, read as P(accept). Lowercase p is the number (e.g. 0.69); capital P(...) is standard math notation for "the probability of ...". For other activations (tanh, ReLU, linear), the output is not a probability and is written a = a(z). p > 0.5 exactly when z > 0.' },
    preject: { label: 'P(reject)', lesson: 1, def: 'The probability of rejecting: 1 − p. With one output node, the two always add to 1.' },
    forward: { label: 'forward pass', lesson: 1, def: 'Running an input through the network to get an output, with the parameters held fixed. Nothing is learned.' },
    fifty: { label: 'decision boundary', lesson: 1, aka: '50/50 point, switch point, undecided', def: 'The offer where p = 0.5 exactly, i.e. z = 0, so x = −b / w. With a positive w, offers below it lean reject and offers above it lean accept; with a negative w that flips. In machine learning this is called the decision boundary. It is the dotted vertical line in Figure D.' },
    threshold: { label: 'decision threshold', lesson: 1, def: 'The output level at or above which the neuron accepts: p ≥ 0.5 for the sigmoid (tanh uses 0). It is the dashed grey horizontal line in Figure D. Where the curve crosses it is the decision boundary.' },
    hidden: { label: 'hidden layer', lesson: 1, def: 'Nodes between the input and the output. "Deep" means many hidden layers. Each node: a weighted sum of the layer before, plus a bias, then an activation.' },
    linear: { label: 'linear (no activation)', lesson: 1, def: 'a(z) = z: no squashing. Not a probability. Stacked layers with no activation collapse into one straight line, so depth buys nothing.' },
    tanh: { label: 'tanh', lesson: 1, def: 'tanh(z) = (e^z − e^(−z)) / (e^z + e^(−z)). Like sigmoid but from −1 to 1, centred on 0.' },
    relu: { label: 'ReLU', lesson: 1, def: 'ReLU(z) = max(0, z). Zero for negative z, a straight line above. The usual choice in hidden layers; language models use smoother cousins (SiLU, GELU).' },
    y: { kind: 'symbol', sym: 'y', name: 'target (label)', label: 'target y (label)', lesson: 2, def: 'The answer we want for an example. Not part of the network: it is what the output p is compared to. Here y = 1 (accept) if x ≥ 5, else 0.' },
    label: { label: 'label rule', lesson: 2, def: 'How each example\'s target is decided. Lesson 2 uses a fair-split rule: accept $5 or more.' },
    error: { label: 'error signal p − y', lesson: 2, def: 'How far off the output was, and in which direction. Negative: it should have been higher. Positive: lower. It is ∂L/∂z for sigmoid with cross-entropy loss.' },
    loss: { aka: 'cost, error function', kind: 'symbol', sym: 'L', name: 'loss', label: 'loss L', lesson: 2, def: 'One number for how wrong the network is. Here cross-entropy: L = −[y ln p + (1 − y) ln(1 − p)]. Training lowers it.' },
    gradient: { label: 'gradient', lesson: 2, def: 'How much the loss L changes when you nudge a parameter: ∂L/∂w and ∂L/∂b. A direction and a size, NOT the new value of the parameter.' },
    dldw: { aka: 'weight gradient, grad w, dL/dw', kind: 'symbol', sym: '∂L/∂w', name: 'loss gradient with respect to w', sort: 'dl/dw', label: '∂L/∂w (loss gradient with respect to w)', lesson: 2, def: 'Read "partial L with respect to w". How much the loss L changes when you nudge only the weight w, holding b and x fixed. Positive means raising w makes the loss worse (so the update lowers w); negative means raising w lowers the loss. Here ∂L/∂w = (p − y)·x.' },
    dldb: { aka: 'bias gradient, grad b, dL/db', kind: 'symbol', sym: '∂L/∂b', name: 'loss gradient with respect to b', sort: 'dl/db', label: '∂L/∂b (loss gradient with respect to b)', lesson: 2, def: 'Read "partial L with respect to b". How much the loss L changes when you nudge only the bias b, holding w and x fixed. Here ∂L/∂b = p − y (just the error signal, because b adds 1:1 to z).' },
    dldz: { aka: 'dL/dz', kind: 'symbol', sym: '∂L/∂z', name: 'loss gradient with respect to z', sort: 'dl/dz', label: '∂L/∂z (loss gradient with respect to z)', lesson: 2, def: 'Read "partial L with respect to z". How much the loss L changes when the weighted sum z moves. For sigmoid with cross-entropy loss, this simplifies cleanly to the error signal p − y.' },
    partial: { kind: 'symbol', sym: '∂', name: 'partial', sort: 'del', label: '∂ (partial)', lesson: 2, def: 'Read "partial" or "del". ∂L/∂w: how L changes when only w moves, everything else held still.' },
    eta: { aka: 'eta, step size, alpha', kind: 'symbol', sym: 'η', name: 'learning rate', label: 'learning rate η', lesson: 2, def: 'η is the Greek letter eta ("AY-tuh"). How big a step to take against the gradient. Too small: slow. Too big: overshoots.' },
    update: { label: 'update rule', lesson: 2, def: 'w ← w − η·∂L/∂w and b ← b − η·∂L/∂b. Step against the gradient, scaled by η.' },
    descent: { label: 'gradient descent', lesson: 2, def: 'Repeatedly stepping every parameter against its gradient to walk the loss downhill. Uses the gradients that backpropagation computes.' },
    backprop: { label: 'backpropagation', lesson: 2, def: 'Computing every gradient by passing the error backwards from the output through each layer with the chain rule. Every training step does it.' },
    chain: { label: 'chain rule', lesson: 2, def: 'Multiply the derivatives along the path: ∂L/∂w = ∂L/∂z · ∂z/∂w = (p − y)·x. In a deep network the chain continues back through every layer.' },
    dzdw: { kind: 'symbol', sym: '∂z/∂w', name: 'how z moves with w (= x)', sort: 'dz/dw', label: '∂z/∂w = x', lesson: 2, def: 'Nudging w changes z by x times as much. So w gets blamed in proportion to its input; an input of 0 means w had no effect and gets no blame.' },
    dzdb: { kind: 'symbol', sym: '∂z/∂b', name: 'how z moves with b (= 1)', sort: 'dz/db', label: '∂z/∂b = 1', lesson: 2, def: 'Nudging any bias changes z by exactly the same amount, so a bias\'s gradient is just the error.' },
    hyperparameter: { label: 'hyperparameter', lesson: 2, def: 'A setting you choose before or around training instead of something training learns. η is one. (The weights and biases are parameters: learned. Settings that change how a finished language model picks its words, such as temperature, are hyperparameters too.)' },
    step: { label: 'step', lesson: 2, def: 'One update of the parameters from one example (here, one offer).' },
    epoch: { label: 'epoch', lesson: 3, def: 'One pass over every training example: here 11 steps, offers $0 to $10 in order.' },
    convergence: { label: 'convergence', lesson: 3, def: 'Training settling down: the loss stops falling noticeably. Here the decisions settle quickly; the weights keep growing slowly forever.' },
    overshoot: { label: 'overshooting', lesson: 3, def: 'With a large η, a step jumps past the low point of the loss, so the loss can rise before it falls.' },
    margin: { label: 'margin', lesson: 3, def: 'How far the boundary sits from the nearest examples. Trained long enough, this neuron puts its decision boundary halfway between $4 and $5, the widest margin.' },
    softmax: { label: 'softmax', lesson: 9, def: 'Parked: turns several logits into probabilities that add to 1. How a language model scores every possible next word.' },
    sampling: { label: 'sampling', lesson: 9, def: 'Parked: the "weighted die" that picks one choice from the probabilities. Temperature, top_p and top_k act here.' },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = { GLOSSARY };
  else root.GLOSSARY = GLOSSARY;
})(typeof window !== 'undefined' ? window : globalThis);
