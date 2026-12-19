// src/operacao/hospedagem.ts
/** Volume mensal a partir do qual o custo fixo da hospedagem fica abaixo do custo variável da alternativa (por mil requisições). */
export function volumeDePontoDeEquilibrio(custoFixoMensal: number, custoPorMilAlternativa: number): number {
  if (custoPorMilAlternativa <= 0) throw new Error('Custo da alternativa deve ser positivo');
  return Math.ceil((custoFixoMensal / custoPorMilAlternativa) * 1000);
}
export const custoPorMilHospedado = (custoFixoMensal: number, requisicoesPorMes: number) => (requisicoesPorMes === 0 ? Infinity : (custoFixoMensal / requisicoesPorMes) * 1000);
// volumeDePontoDeEquilibrio(730, 6.1) = 119_673; custoPorMilHospedado(730, 400_000) = 1.825
