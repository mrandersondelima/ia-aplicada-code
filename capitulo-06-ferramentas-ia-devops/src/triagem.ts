// src/triagem.ts
import type { Achado } from './achados.js';

export interface ContextoServico { nome: string; exposto: boolean; dadosSensiveis: boolean; ambiente: 'prod' | 'staging' | 'dev' }

/** Pontuação determinística. A IA não decide a prioridade; apenas explica e redige. */
export function pontuar(a: Achado, ctx: ContextoServico, kev: Set<string>, epss: Map<string, number>): number {
  const base = { CRITICAL: 40, HIGH: 25, MEDIUM: 10, LOW: 2 }[a.severidade];
  let s = base;
  if (kev.has(a.id)) s += 40;                              // já explorada na prática
  s += Math.round((epss.get(a.id) ?? 0) * 30);              // probabilidade de exploração (0 a 1)
  if (ctx.exposto) s += 15;
  if (ctx.dadosSensiveis) s += 10;
  if (ctx.ambiente !== 'prod') s -= 15;
  if (a.correcao) s += 5;                                  // tem correção disponível: acionável
  return s;
}

export function priorizar(achados: Achado[], ctx: ContextoServico, kev: Set<string>, epss: Map<string, number>) {
  const vistos = new Set<string>();
  return achados
    .filter(a => { const k = `${a.id}|${a.recurso}`; if (vistos.has(k)) return false; vistos.add(k); return true; })
    .map(a => ({ a, pontos: pontuar(a, ctx, kev, epss) }))
    .sort((x, y) => y.pontos - x.pontos);
}
