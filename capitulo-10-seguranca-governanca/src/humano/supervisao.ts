// src/humano/supervisao.ts
export interface Revisao { id: string; plantada: boolean; decisaoHumana: 'aprovou' | 'corrigiu'; segundos: number }

export interface Indicadores { n: number; taxaAprovacao: number; plantadas: number; taxaDeteccao: number | null; medianaSegundos: number }

export function indicadoresDeSupervisao(rs: Revisao[]): Indicadores {
  const n = rs.length;
  const aprovou = rs.filter(r => r.decisaoHumana === 'aprovou').length;
  const plantadas = rs.filter(r => r.plantada);
  const pegas = plantadas.filter(r => r.decisaoHumana === 'corrigiu').length;
  const t = rs.map(r => r.segundos).sort((a, b) => a - b);
  const mediana = n === 0 ? 0 : n % 2 === 1 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2;
  return { n, taxaAprovacao: n === 0 ? 0 : aprovou / n, plantadas: plantadas.length, taxaDeteccao: plantadas.length === 0 ? null : pegas / plantadas.length, medianaSegundos: mediana };
}

export interface LimitesSupervisao { aprovacaoMax: number; deteccaoMin: number; medianaMinSegundos: number }
export const LIMITES_PADRAO: LimitesSupervisao = { aprovacaoMax: 0.97, deteccaoMin: 0.7, medianaMinSegundos: 8 };

/** Sinais de que a supervisão virou carimbo. Os limites devem ser calibrados por tarefa. */
export function alertasDeCarimbo(i: Indicadores, l: LimitesSupervisao = LIMITES_PADRAO): string[] {
  const a: string[] = [];
  if (i.taxaAprovacao > l.aprovacaoMax) a.push(`Aprovação de ${(i.taxaAprovacao * 100).toFixed(1)}% acima de ${(l.aprovacaoMax * 100).toFixed(0)}%`);
  if (i.taxaDeteccao === null) a.push('Sem erros plantados: a supervisão não está sendo testada');
  else if (i.taxaDeteccao < l.deteccaoMin) a.push(`Detecção de erros plantados de ${(i.taxaDeteccao * 100).toFixed(0)}%, abaixo de ${(l.deteccaoMin * 100).toFixed(0)}%`);
  if (i.medianaSegundos < l.medianaMinSegundos) a.push(`Mediana de ${i.medianaSegundos}s por caso, abaixo de ${l.medianaMinSegundos}s`);
  return a;
}
