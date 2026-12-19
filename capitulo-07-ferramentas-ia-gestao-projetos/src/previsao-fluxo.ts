// src/previsao-fluxo.ts
import { criarRNG, percentil } from './aleatorio.js';

/** Quantas sprints até concluir `restante` pontos, sorteando do histórico de velocidades. */
export function sprintsAteConcluir(historico: number[], restante: number, rodadas = 10_000, semente = 7, maxSprints = 100) {
  if (!historico.length || historico.every(v => v <= 0)) throw new Error('Histórico sem entregas: não há base para prever');
  const rng = criarRNG(semente); const res: number[] = [];
  for (let r = 0; r < rodadas; r++) {
    let feito = 0, n = 0;
    while (feito < restante && n < maxSprints) { feito += historico[Math.floor(rng() * historico.length)]; n++; }
    res.push(n);
  }
  res.sort((a, b) => a - b);
  const dist = new Map<number, number>(); for (const n of res) dist.set(n, (dist.get(n) ?? 0) + 1);
  return { p50: percentil(res, 0.5), p85: percentil(res, 0.85), p95: percentil(res, 0.95), distribuicao: [...dist].sort((a, b) => a[0] - b[0]).map(([sprints, c]) => ({ sprints, probabilidade: +(c / rodadas).toFixed(3) })) };
}

/** Quantos itens/pontos teremos concluído em `n` sprints? Retorna percentis do TOTAL (note: P85 do que se entrega é o valor que se supera em 85% dos casos). */
export function entregaEmSprints(historico: number[], n: number, rodadas = 10_000, semente = 11) {
  const rng = criarRNG(semente); const res: number[] = [];
  for (let r = 0; r < rodadas; r++) { let s = 0; for (let i = 0; i < n; i++) s += historico[Math.floor(rng() * historico.length)]; res.push(s); }
  res.sort((a, b) => a - b);
  return { p15: percentil(res, 0.15), p50: percentil(res, 0.5), p85: percentil(res, 0.85) };     // com 85% de confiança, entregamos pelo menos o P15
}
