import * as tf from '@tensorflow/tfjs';

function atencao(Q, K, V) {            // shapes [tokens, d]
  const d = Q.shape[1];
  const scores = tf.matMul(Q, K, false, true).div(Math.sqrt(d)); // [tokens, tokens]
  // máscara causal: um token não enxerga o futuro
  const n = Q.shape[0];
  const mascara = tf.linalg.bandPart(tf.ones([n, n]), -1, 0);
  const mascarado = scores.add(mascara.sub(1).mul(1e9));
  const pesos = tf.softmax(mascarado);     // cada linha soma 1
  return tf.matMul(pesos, V);
}
