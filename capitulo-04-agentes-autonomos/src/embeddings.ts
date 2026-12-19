// src/embeddings.ts
export interface Embedder { embed(textos: string[]): Promise<number[][]>; }

export function cosseno(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; }
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}

// Embedder FALSO para estudo e testes: contagem de palavras em um espaço de 64 posições (hash).
// NÃO capta significado, só palavras em comum; em produção use um modelo de embeddings real.
export class EmbedderLexico implements Embedder {
  async embed(textos: string[]) {
    return textos.map(t => {
      const v = new Array(64).fill(0);
      for (const p of t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\W+/).filter(w => w.length > 2)) {
        let h = 0; for (const ch of p) h = (h * 31 + ch.charCodeAt(0)) % 64;
        v[h] += 1;
      }
      return v;
    });
  }
}
