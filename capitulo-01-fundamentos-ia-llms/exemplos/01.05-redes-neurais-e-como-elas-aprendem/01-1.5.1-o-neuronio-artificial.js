const sigmoide = z => 1 / (1 + Math.exp(-z));

function neuronio(entradas, pesos, vies) {
  const z = entradas.reduce((s, x, i) => s + x * pesos[i], vies);
  return sigmoide(z);
}

// Neurônio que implementa a porta lógica E (AND), com pesos escolhidos à mão
const AND = (a, b) => neuronio([a, b], [10, 10], -15) > 0.5 ? 1 : 0;
console.log(AND(0,0), AND(0,1), AND(1,0), AND(1,1)); // 0 0 0 1
