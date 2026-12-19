const dados = [[0, 1.1], [1, 2.9], [2, 5.2], [3, 6.8], [4, 9.1]];
let w = 0, b = 0;
const taxa = 0.02;

for (let epoca = 0; epoca < 2000; epoca++) {
  let gw = 0, gb = 0;
  for (const [x, y] of dados) {
    const erro = (w * x + b) - y;   // previsão - real
    gw += 2 * erro * x;             // derivada do erro² em w
    gb += 2 * erro;                 // derivada do erro² em b
  }
  w -= taxa * gw / dados.length;
  b -= taxa * gb / dados.length;
}
console.log(w.toFixed(2), b.toFixed(2)); // ≈ 2.00  1.04
