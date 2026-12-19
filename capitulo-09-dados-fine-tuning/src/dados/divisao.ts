// src/dados/divisao.ts
const fnv1a = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

export type Particao = 'treino' | 'validacao' | 'teste';

export function particaoDoGrupo(grupo: string, sal = 'v1', pesos = { treino: 80, validacao: 10 }): Particao {
  const b = fnv1a(`${sal}:${grupo}`) % 100;
  return b < pesos.treino ? 'treino' : b < pesos.treino + pesos.validacao ? 'validacao' : 'teste';
}

export function dividir<T>(itens: T[], grupo: (i: T) => string, sal = 'v1', pesos = { treino: 80, validacao: 10 }): Record<Particao, T[]> {
  const r: Record<Particao, T[]> = { treino: [], validacao: [], teste: [] };
  for (const i of itens) r[particaoDoGrupo(grupo(i), sal, pesos)].push(i);
  return r;
}
