// src/finops.ts
export interface LinhaCusto { servico: string; ambiente: string; dia: string; custo: number }

export function custoUnitario(linhas: LinhaCusto[], requisicoesPorServico: Record<string, number>) {
  const por = new Map<string, number>();
  for (const l of linhas) por.set(l.servico, (por.get(l.servico) ?? 0) + l.custo);
  return [...por].map(([servico, custo]) => ({
    servico, custo: +custo.toFixed(2),
    custoPorMilReq: requisicoesPorServico[servico] ? +(1000 * custo / requisicoesPorServico[servico]).toFixed(4) : null
  })).sort((a, b) => b.custo - a.custo);
}

/** Compara a semana atual com a anterior e destaca variações relevantes. */
export function variacoes(linhas: LinhaCusto[], hoje: Date, limitePct = 20, minimo = 50) {
  const soma = (ini: number, fim: number) => { const m = new Map<string, number>(); for (const l of linhas) { const d = (hoje.getTime() - new Date(l.dia).getTime()) / 864e5; if (d >= ini && d < fim) m.set(l.servico, (m.get(l.servico) ?? 0) + l.custo); } return m; };
  const atual = soma(0, 7), anterior = soma(7, 14);
  return [...atual].map(([s, c]) => { const a = anterior.get(s) ?? 0; return { servico: s, atual: +c.toFixed(2), anterior: +a.toFixed(2), deltaPct: a ? +((100 * (c - a)) / a).toFixed(1) : null }; })
    .filter(v => Math.abs(v.atual - v.anterior) >= minimo && (v.deltaPct === null || Math.abs(v.deltaPct) >= limitePct))
    .sort((x, y) => Math.abs(y.atual - y.anterior) - Math.abs(x.atual - x.anterior));
}
