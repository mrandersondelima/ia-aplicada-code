import * as tf from '@tensorflow/tfjs';

// Regra oculta (que o modelo deve descobrir): compra se tempo > 5 min e idade entre 25 e 55
function gerarDados(n) {
  const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const idade = 18 + Math.random() * 52;       // 18..70
    const tempo = Math.random() * 12;            // 0..12 min
    const compra = tempo > 5 && idade >= 25 && idade <= 55 ? 1 : 0;
    // 5% de ruído nos rótulos, como no mundo real
    X.push([idade, tempo]);
    y.push(Math.random() < 0.05 ? 1 - compra : compra);
  }
  return { X, y };
}

const { X, y } = gerarDados(2000);

// Separar treino (80%) e validação (20%)
const corte = Math.floor(X.length * 0.8);

// Normalização: use média e desvio do TREINO (nunca da validação)
const xTreinoBruto = tf.tensor2d(X.slice(0, corte));
const media = xTreinoBruto.mean(0);
const desvio = xTreinoBruto.sub(media).square().mean(0).sqrt();
const norm = t => t.sub(media).div(desvio);

const xTreino = norm(xTreinoBruto);
const yTreino = tf.tensor2d(y.slice(0, corte), [corte, 1]);
const xVal = norm(tf.tensor2d(X.slice(corte)));
const yVal = tf.tensor2d(y.slice(corte), [X.length - corte, 1]);
