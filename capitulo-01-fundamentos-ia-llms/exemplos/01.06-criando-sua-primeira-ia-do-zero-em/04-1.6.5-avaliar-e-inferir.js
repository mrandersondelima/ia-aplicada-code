const [perda, acc] = modelo.evaluate(xVal, yVal);
console.log('acurácia de validação:', (await acc.data())[0]);

// Inferência para novos clientes
function preverCompra(idade, tempo) {
  return tf.tidy(() => {
    const entrada = norm(tf.tensor2d([[idade, tempo]]));
    return modelo.predict(entrada).dataSync()[0];
  });
}
console.log(preverCompra(35, 8));   // alto, ~0.95
console.log(preverCompra(35, 2));   // baixo, ~0.03
console.log(preverCompra(65, 9));   // baixo
