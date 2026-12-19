function softmax(xs) {
  const max = Math.max(...xs);                 // estabilidade numérica
  const exps = xs.map(x => Math.exp(x - max));
  const soma = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / soma);
}
softmax([2, 1, 0.1]); // ≈ [0.659, 0.242, 0.099], soma 1
