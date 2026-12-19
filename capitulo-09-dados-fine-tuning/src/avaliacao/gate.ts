// src/avaliacao/gate.ts
export interface Relatorio { exato: number; jsonValido: number; gerais: number; p95Ms: number; custoPorMilUSD: number }
export interface Criterios { ganhoMinimo: number; jsonValidoMin: number; quedaGeraisMax: number; p95MaxMs: number; custoMaxPorMilUSD: number }

export function decidirPromocao(base: Relatorio, cand: Relatorio, ic95Melhoria: [number, number], c: Criterios) {
  const motivos: string[] = [];
  const melhoria = cand.exato - base.exato;
  if (ic95Melhoria[0] <= 0) motivos.push(`Melhoria não é distinguível de zero (IC95 ${ic95Melhoria[0].toFixed(3)} a ${ic95Melhoria[1].toFixed(3)})`);
  if (melhoria < c.ganhoMinimo) motivos.push(`Ganho de ${(melhoria * 100).toFixed(1)} pontos abaixo do mínimo de ${(c.ganhoMinimo * 100).toFixed(1)}`);
  if (cand.jsonValido < c.jsonValidoMin) motivos.push(`JSON válido ${(cand.jsonValido * 100).toFixed(1)}% abaixo de ${(c.jsonValidoMin * 100).toFixed(1)}%`);
  if (base.gerais - cand.gerais > c.quedaGeraisMax) motivos.push(`Capacidades gerais caíram ${((base.gerais - cand.gerais) * 100).toFixed(1)} pontos`);
  if (cand.p95Ms > c.p95MaxMs) motivos.push(`p95 de ${cand.p95Ms} ms acima de ${c.p95MaxMs} ms`);
  if (cand.custoPorMilUSD > c.custoMaxPorMilUSD) motivos.push(`Custo por mil de ${cand.custoPorMilUSD} acima do teto de ${c.custoMaxPorMilUSD}`);
  return { aprovado: motivos.length === 0, motivos };
}
