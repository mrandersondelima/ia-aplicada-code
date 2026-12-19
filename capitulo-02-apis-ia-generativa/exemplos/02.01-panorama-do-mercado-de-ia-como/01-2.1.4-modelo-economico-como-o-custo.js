const precoEntradaPorMilhao = 0.50;
const precoSaidaPorMilhao = 1.50;

function custo(tokensEntrada, tokensSaida) {
  return (tokensEntrada * precoEntradaPorMilhao + tokensSaida * precoSaidaPorMilhao) / 1_000_000;
}

// Chatbot de atendimento: 1500 tokens de contexto + pergunta, 300 de resposta
const porConversa = custo(1500, 300);          // US$ 0.0012
const porMes = porConversa * 100_000;           // 100 mil conversas => US$ 120
console.log(porConversa, porMes);
