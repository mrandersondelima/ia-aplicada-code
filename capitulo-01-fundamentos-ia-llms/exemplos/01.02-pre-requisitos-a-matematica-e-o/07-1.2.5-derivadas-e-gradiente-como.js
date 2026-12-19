let x = 10;
const taxa = 0.1;           // tamanho do passo (learning rate)
for (let i = 0; i < 50; i++) {
  const grad = 2 * x;       // derivada de x^2
  x = x - taxa * grad;      // anda contra o gradiente
}
console.log(x); // ~0.00001, o mínimo de x^2
