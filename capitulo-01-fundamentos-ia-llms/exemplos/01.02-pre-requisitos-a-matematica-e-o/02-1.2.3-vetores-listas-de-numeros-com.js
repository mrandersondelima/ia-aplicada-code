const a = [1, 2, 3];
const b = [4, 5, 6];

const soma = a.map((x, i) => x + b[i]);              // [5, 7, 9]
const escalar = a.map(x => x * 2);                    // [2, 4, 6]
const produtoEscalar = a.reduce((s, x, i) => s + x * b[i], 0); // 1*4+2*5+3*6 = 32
