// src/dados/kappa.ts
export function kappaDeCohen(a: string[], b: string[]): number {
  if (a.length !== b.length || a.length === 0) throw new Error('As listas devem ter o mesmo tamanho e não ser vazias');
  const n = a.length, categorias = [...new Set([...a, ...b])];
  const po = a.filter((x, i) => x === b[i]).length / n;
  const pe = categorias.reduce((s, c) => s + (a.filter(x => x === c).length / n) * (b.filter(x => x === c).length / n), 0);
  return pe === 1 ? 1 : (po - pe) / (1 - pe);
}
