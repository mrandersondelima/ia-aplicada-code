const img = tf.tidy(() =>
  tf.browser.fromPixels(document.getElementById('foto'))
    .resizeBilinear([224, 224])
    .toFloat().div(255)
    .expandDims(0)      // adiciona a dimensão de lote: [1,224,224,3]
);

tf.oneHot(tf.tensor1d([0, 2, 1], 'int32'), 3).print();
