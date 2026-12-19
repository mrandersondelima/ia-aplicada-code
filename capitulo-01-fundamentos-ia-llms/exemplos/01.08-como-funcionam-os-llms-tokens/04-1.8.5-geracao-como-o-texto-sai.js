// Temperature na prática: divida os logits por T antes da softmax
const softmaxT = (logits, T) => {
  const m = Math.max(...logits);
  const e = logits.map(l => Math.exp((l - m) / T));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map(x => x / s);
};
softmaxT([2, 1, 0], 1.0);  // [0.665, 0.245, 0.090]
softmaxT([2, 1, 0], 0.2);  // [0.993, 0.007, 0.000]  (quase determinístico)
softmaxT([2, 1, 0], 2.0);  // [0.506, 0.307, 0.186]  (mais espalhado)
