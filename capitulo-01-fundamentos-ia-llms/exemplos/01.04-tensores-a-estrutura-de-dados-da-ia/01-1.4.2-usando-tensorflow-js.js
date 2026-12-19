import * as tf from '@tensorflow/tfjs';

const escalar = tf.scalar(5);
const vetor = tf.tensor1d([1, 2, 3]);
const matriz = tf.tensor2d([[1, 2], [3, 4]]);
const tensor3d = tf.zeros([2, 3, 4]);

console.log(matriz.shape);   // [2, 2]
console.log(matriz.dtype);   // 'float32'
console.log(tensor3d.rank);  // 3
matriz.print();
