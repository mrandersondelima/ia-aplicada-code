// src/otimizacao/atender.ts
import type { CacheSemantico } from './cache-semantico.js';
import { comCacheSemantico } from './cache-semantico.js';
import type { Intencao, Rota } from './intencao.js';

export interface Deps {
  classificar: (texto: string) => Promise<Rota>;
  cache: CacheSemantico; versaoBase: string;
  manipuladores: Record<Intencao, (texto: string) => Promise<string>>;
}
/** Apenas intenções que não dependem de dados do usuário podem usar o cache semântico. */
const CACHEAVEIS: Intencao[] = ['saudacao', 'politica'];

export async function atender(d: Deps, ctx: { escopo: string }, texto: string) {
  const rota = await d.classificar(texto);
  const r = await comCacheSemantico(d.cache, { escopo: ctx.escopo, versaoBase: d.versaoBase, cacheavel: CACHEAVEIS.includes(rota.intencao) }, texto, () => d.manipuladores[rota.intencao](texto));
  return { ...r, intencao: rota.intencao, origemRota: rota.origem };
}
