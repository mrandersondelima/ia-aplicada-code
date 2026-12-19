// src/dados/balanceamento.ts
function mulberry32(semente: number) {
  let a = semente | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Embaralha uma cópia (Fisher-Yates) com semente: reprodutível. */
export function embaralhar<T>(v: T[], semente = 1): T[] {
  const r = mulberry32(semente), a = [...v];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function distribuicao<T>(itens: T[], chave: (i: T) => string): Record<string, number> {
  const d: Record<string, number> = {};
  for (const i of itens) { const k = chave(i); d[k] = (d[k] ?? 0) + 1; }
  return d;
}

/** Limita cada classe a `teto` exemplos, sorteando quais ficam (reprodutível). Classes menores que o teto ficam inteiras. */
export function limitarPorClasse<T>(itens: T[], chave: (i: T) => string, teto: number, semente = 1): T[] {
  const grupos = new Map<string, T[]>();
  for (const i of itens) { const k = chave(i); grupos.set(k, [...(grupos.get(k) ?? []), i]); }
  return [...grupos.values()].flatMap(g => (g.length <= teto ? g : embaralhar(g, semente).slice(0, teto)));
}
