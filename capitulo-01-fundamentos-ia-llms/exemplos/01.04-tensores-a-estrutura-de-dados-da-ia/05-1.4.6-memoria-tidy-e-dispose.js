const resultado = tf.tidy(() => {
  const x = tf.randomNormal([1000, 1000]);
  return x.matMul(x).sum();   // intermediários são liberados
});
console.log(tf.memory().numTensors); // acompanhe vazamentos
resultado.dispose();                  // libere o que você manteve
