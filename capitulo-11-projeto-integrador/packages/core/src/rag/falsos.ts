// packages/core/src/rag/falsos.ts
import type { Embedder, ModeloDeLinguagem } from './tipos.js';

export const normalizar = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ');
export const palavras = (t: string) => normalizar(t).split(/\s+/).filter(w => w.length > 2);

function fnv1a(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}

export const produtoEscalar = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * (b[i] ?? 0), 0);
export const norma = (a: number[]) => Math.sqrt(produtoEscalar(a, a));
export function cosseno(a: number[], b: number[]): number {
  const n = norma(a) * norma(b);
  return n === 0 ? 0 : produtoEscalar(a, b) / n;
}

export class EmbeddingFalso implements Embedder {
  constructor(readonly dimensao = 64) {}
  async embed(textos: string[]): Promise<number[][]> {
    return textos.map(t => {
      const v = new Array<number>(this.dimensao).fill(0);
      for (const w of palavras(t)) v[fnv1a(w) % this.dimensao]! += 1;
      const n = norma(v);
      return n === 0 ? v : v.map(x => x / n);
    });
  }
}

/** Modelo falso: devolve a resposta fornecida pelo teste e conta tokens de forma aproximada. */
export class ModeloFalso implements ModeloDeLinguagem {
  public chamadas: { sistema: string; usuario: string }[] = [];
  constructor(private responder: (usuario: string) => string = () => 'Resposta de teste [1].') {}
  async gerar(prompt: { sistema: string; usuario: string }) {
    this.chamadas.push(prompt);
    const texto = this.responder(prompt.usuario);
    const aprox = (s: string) => Math.ceil(s.length / 4);
    return { texto, uso: { tokensEntrada: aprox(prompt.sistema + prompt.usuario), tokensSaida: aprox(texto) } };
  }
}
