const modelo = tf.sequential();
modelo.add(tf.layers.dense({ inputShape: [2], units: 16, activation: 'relu' }));
modelo.add(tf.layers.dense({ units: 8, activation: 'relu' }));
modelo.add(tf.layers.dense({ units: 1, activation: 'sigmoid' })); // probabilidade

modelo.compile({
  optimizer: tf.train.adam(0.01),
  loss: 'binaryCrossentropy',
  metrics: ['accuracy'],
});
modelo.summary();
