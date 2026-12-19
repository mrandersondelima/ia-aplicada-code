// Registro de custo por chamada: sempre use algo assim em produção
const PRECOS = {                                // US$ por 1 milhão de tokens (exemplo; confira os atuais)
  'gpt-6-luna': { entrada: 0.15, saida: 0.60 },   // valores ilustrativos: troque pelos preços vigentes do modelo
};

export function calcularCusto(modelo, uso) {
  const p = PRECOS[modelo]; if (!p) return null;
  return (uso.entrada * p.entrada + uso.saida * p.saida) / 1e6;
}
