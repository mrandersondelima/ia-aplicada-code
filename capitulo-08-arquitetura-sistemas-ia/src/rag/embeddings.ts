// src/rag/embeddings.ts
export interface Embedder { nome: string; dim: number; embed(textos: string[]): Promise<number[][]> }

export const normalizar = (v: number[]) => { const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1; return v.map(x => x / n); };
export const cosseno = (a: number[], b: number[]) => {
  let s = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? s / Math.sqrt(na * nb) : 0;
};

/** Minúsculas, sem acentos, só letras e números. */
export const tokenizar = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 1);

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/** Embedder de teste: "saco de palavras" em hash. Determinístico, sem rede, sem semântica. */
export function embedderFalso(dim = 256): Embedder {
  return { nome: 'falso-hash', dim, async embed(textos) {
    return textos.map(t => { const v = new Array(dim).fill(0); for (const w of tokenizar(t)) v[hash(w) % dim] += 1; return normalizar(v); });
  } };
}
