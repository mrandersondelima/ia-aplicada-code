// src/previsao-custo.ts
export function projetarMes(gastoPorDia: number[], diasNoMes: number) {
  const n = gastoPorDia.length, acumulado = gastoPorDia.reduce((s, v) => s + v, 0);
  const recentes = gastoPorDia.slice(-7), ritmo = recentes.reduce((s, v) => s + v, 0) / Math.max(1, recentes.length);
  const restantes = Math.max(0, diasNoMes - n);
  const previsto = acumulado + ritmo * restantes;
  // faixa simples a partir da variabilidade recente
  const desvio = Math.sqrt(recentes.reduce((s, v) => s + (v - ritmo) ** 2, 0) / Math.max(1, recentes.length));
  return { acumulado: +acumulado.toFixed(2), previsto: +previsto.toFixed(2), minimo: +(acumulado + Math.max(0, ritmo - 2 * desvio) * restantes).toFixed(2), maximo: +(acumulado + (ritmo + 2 * desvio) * restantes).toFixed(2) };
}

export function alertaOrcamento(proj: ReturnType<typeof projetarMes>, orcamento: number) {
  if (proj.minimo > orcamento) return { nivel: 'critico', msg: `Mesmo no cenário otimista (${proj.minimo}) o orçamento ${orcamento} será ultrapassado` };
  if (proj.previsto > orcamento) return { nivel: 'alerta', msg: `Previsto ${proj.previsto} excede o orçamento ${orcamento}` };
  if (proj.maximo > orcamento) return { nivel: 'atencao', msg: `Cenário pessimista (${proj.maximo}) excede o orçamento` };
  return { nivel: 'ok', msg: 'Dentro do orçamento' };
}
