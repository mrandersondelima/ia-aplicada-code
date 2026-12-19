// Divisão simples de dados em JavaScript
function embaralhar(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const dados = embaralhar(Array.from({ length: 100 }, (_, i) => i));
const treino = dados.slice(0, 70);
const validacao = dados.slice(70, 85);
const teste = dados.slice(85);
