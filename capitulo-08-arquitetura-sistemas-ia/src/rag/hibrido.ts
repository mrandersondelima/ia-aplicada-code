// src/rag/hibrido.ts
import { tokenizar } from './embeddings.js';
import type { Chunk } from './trechos.js';
import type { Filtro, IndiceVetorial, Resultado } from './basico.js';

export class IndiceBM25 {
  private docs: { chunk: Chunk; tf: Map<string, number>; len: number }[] = []; private df = new Map<string, number>(); private somaLen = 0;
  constructor(private k1 = 1.5, private b = 0.75) {}
  adicionar(chunks: Chunk[]) {
    for (const c of chunks) {
      const ts = tokenizar(c.texto), tf = new Map<string, number>();
      for (const t of ts) tf.set(t, (tf.get(t) ?? 0) + 1);
      for (const t of tf.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
      this.docs.push({ chunk: c, tf, len: ts.length }); this.somaLen += ts.length;
    }
  }
  buscar(consulta: string, k = 4, filtro?: Filtro): Resultado[] {
    const N = this.docs.length, media = this.somaLen / (N || 1), termos = [...new Set(tokenizar(consulta))];
    return this.docs.filter(d => !filtro || filtro(d.chunk)).map(d => {
      let s = 0;
      for (const t of termos) {
        const f = d.tf.get(t) ?? 0; if (!f) continue;
        const n = this.df.get(t) ?? 0, idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        s += idf * (f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + this.b * d.len / media));
      }
      return { chunk: d.chunk, pontuacao: s };
    }).filter(r => r.pontuacao > 0).sort((a, b) => b.pontuacao - a.pontuacao).slice(0, k);
  }
}

export function rrf(listas: Resultado[][], k = 4, c = 60): Resultado[] {
  const acc = new Map<string, { chunk: Chunk; s: number }>();
  for (const lista of listas) lista.forEach((r, i) => {
    const e = acc.get(r.chunk.id) ?? { chunk: r.chunk, s: 0 };
    e.s += 1 / (c + i + 1); acc.set(r.chunk.id, e);                                   // i+1 = posição (1ª, 2ª, ...)
  });
  return [...acc.values()].sort((a, b) => b.s - a.s).slice(0, k).map(e => ({ chunk: e.chunk, pontuacao: e.s }));
}

export async function buscaHibrida(vet: IndiceVetorial, bm: IndiceBM25, consulta: string, k = 4, filtro?: Filtro) {
  const n = k * 3;                                                                      // busca mais candidatos em cada lado e funde
  const [a, b] = await Promise.all([vet.buscar(consulta, n, filtro), Promise.resolve(bm.buscar(consulta, n, filtro))]);
  return rrf([a, b], k);
}
