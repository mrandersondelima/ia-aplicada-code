// src/plataforma/qualidade.ts
export interface Amostra { id: string; intencao: string; nota?: number; sinais: { pediuHumano?: boolean; reformulou?: boolean; polegarBaixo?: boolean } }

/** Taxa de sinais negativos por intenção. Um número simples que já aponta onde investigar. */
export function taxaNegativaPorIntencao(amostras: Amostra[]): Record<string, number> {
  const por: Record<string, { n: number; neg: number }> = {};
  for (const a of amostras) {
    const g = (por[a.intencao] ??= { n: 0, neg: 0 }); g.n++;
    if (a.sinais.pediuHumano || a.sinais.reformulou || a.sinais.polegarBaixo) g.neg++;
  }
  return Object.fromEntries(Object.entries(por).map(([k, v]) => [k, v.neg / v.n]));
}

/** Amostragem estratificada: pega até `porGrupo` itens por intenção, priorizando os de sinal negativo. */
export function amostrarParaRevisao(amostras: Amostra[], porGrupo: number): Amostra[] {
  const grupos = new Map<string, Amostra[]>();
  for (const a of amostras) grupos.set(a.intencao, [...(grupos.get(a.intencao) ?? []), a]);
  const neg = (a: Amostra) => (a.sinais.pediuHumano || a.sinais.reformulou || a.sinais.polegarBaixo ? 1 : 0);
  return [...grupos.values()].flatMap(g => [...g].sort((x, y) => neg(y) - neg(x)).slice(0, porGrupo));
}

/** Deriva simples: diferença relativa entre a média atual e a de referência. */
export function derivaRelativa(referencia: number[], atual: number[]): number {
  const media = (v: number[]) => v.reduce((s, x) => s + x, 0) / (v.length || 1);
  const r = media(referencia);
  return r === 0 ? (media(atual) === 0 ? 0 : Infinity) : (media(atual) - r) / r;
}
