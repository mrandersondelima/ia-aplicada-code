// src/montecarlo-cronograma.ts
import { caminhoCritico, type Atividade } from './cronograma.js';
import { criarRNG, percentil, triangular } from './aleatorio.js';

export interface Tres { id: string; otimista: number; provavel: number; pessimista: number }

export function simularCronograma(base: Atividade[], tres: Tres[], rodadas = 10_000, semente = 42) {
  const rng = criarRNG(semente); const porId = new Map(tres.map(t => [t.id, t]));
  for (const a of base) if (!porId.has(a.id)) throw new Error(`Faltam três pontos para ${a.id}`);
  const totais: number[] = []; const criticas = new Map<string, number>();
  for (let r = 0; r < rodadas; r++) {
    const plano = base.map(a => { const t = porId.get(a.id)!; return { ...a, duracao: triangular(rng, t.otimista, t.provavel, t.pessimista) }; });
    const res = caminhoCritico(plano);
    totais.push(res.duracaoTotal);
    for (const x of res.atividades) if (x.critica) criticas.set(x.id, (criticas.get(x.id) ?? 0) + 1);
  }
  totais.sort((a, b) => a - b);
  const media = totais.reduce((s, v) => s + v, 0) / totais.length;
  return {
    rodadas, media: +media.toFixed(1),
    p50: +percentil(totais, 0.5).toFixed(1), p85: +percentil(totais, 0.85).toFixed(1), p95: +percentil(totais, 0.95).toFixed(1),
    minimo: +totais[0].toFixed(1), maximo: +totais.at(-1)!.toFixed(1),
    indiceCriticidade: Object.fromEntries(base.map(a => [a.id, +((criticas.get(a.id) ?? 0) / rodadas).toFixed(2)]))
  };
}
