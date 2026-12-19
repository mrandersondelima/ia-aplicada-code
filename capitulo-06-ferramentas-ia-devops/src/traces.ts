// src/traces.ts: tempo próprio por span e por serviço
export interface Span { spanId: string; paiId?: string; servico: string; operacao: string; duracaoUs: number; erro: boolean }

export function gargalos(spans: Span[], topo = 3) {
  const filhos = new Map<string, number>();
  for (const s of spans) if (s.paiId) filhos.set(s.paiId, (filhos.get(s.paiId) ?? 0) + s.duracaoUs);
  const proprio = spans.map(s => ({ ...s, proprioUs: Math.max(0, s.duracaoUs - (filhos.get(s.spanId) ?? 0)) }));   // aproximação: filhos paralelos podem somar mais que o pai
  const porServico = new Map<string, number>();
  for (const s of proprio) porServico.set(s.servico, (porServico.get(s.servico) ?? 0) + s.proprioUs);
  const total = Math.max(...spans.map(s => s.duracaoUs));
  return {
    topSpans: [...proprio].sort((a, b) => b.proprioUs - a.proprioUs).slice(0, topo).map(s => ({ servico: s.servico, operacao: s.operacao, ms: +(s.proprioUs / 1000).toFixed(1), erro: s.erro })),
    porServicoPct: Object.fromEntries([...porServico].map(([k, v]) => [k, +(100 * v / total).toFixed(1)])),
    comErro: spans.filter(s => s.erro).map(s => `${s.servico}:${s.operacao}`)
  };
}
