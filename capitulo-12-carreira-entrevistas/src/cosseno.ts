// src/cosseno.ts
export function cosseno(a: number[], b: number[]): number {
  if (a.length !== b.length) throw new Error('dimensões diferentes');
  let p = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    p += a[i]! * b[i]!;
    na += a[i]! * a[i]!;
    nb += b[i]! * b[i]!;
  }
  if (na === 0 || nb === 0) return 0; // vetor nulo: sem direção definida
  return p / Math.sqrt(na * nb);
}

export function topK(consulta: number[], docs: { id: string; vetor: number[] }[], k: number) {
  if (!Number.isInteger(k) || k < 1) throw new Error('k inválido');
  return docs
    .map(d => ({ id: d.id, score: cosseno(consulta, d.vetor) }))
    .sort((x, y) => y.score - x.score || x.id.localeCompare(y.id)) // desempate estável por id
    .slice(0, k);
}
