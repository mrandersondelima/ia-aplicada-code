// src/plataforma/slo.ts
export interface Janela { total: number; ruins: number }
/** Fração do orçamento de erro consumida: ruins / (total * (1 - slo)). Acima de 1 = SLO violado na janela. */
export function consumoDoOrcamento(j: Janela, slo: number): number {
  if (slo <= 0 || slo >= 1) throw new Error('O SLO deve estar entre 0 e 1 (exclusive)');
  if (j.total === 0) return 0;
  return j.ruins / (j.total * (1 - slo));
}
/** Taxa de consumo (burn rate): quantas vezes mais rápido que o ritmo "permitido" estamos queimando o orçamento. */
export function burnRate(janelaCurta: Janela, slo: number): number {
  if (janelaCurta.total === 0) return 0;
  return (janelaCurta.ruins / janelaCurta.total) / (1 - slo);
}
/** Alerta de duas janelas: a curta confirma que ainda está acontecendo, a longa confirma que é relevante. */
export const alertar = (curta: Janela, longa: Janela, slo: number, limite: number) => burnRate(curta, slo) >= limite && burnRate(longa, slo) >= limite;
