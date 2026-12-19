const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cosseno = (a, b) => dot(a, b) / (norma(a) * norma(b));

cosseno([1, 0], [1, 0]);   // 1
cosseno([1, 0], [0, 1]);   // 0
cosseno([1, 1], [2, 2]);   // 1 (mesma direção, tamanhos diferentes)
