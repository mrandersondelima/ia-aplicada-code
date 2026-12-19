// src/otimizacao/cache-semantico.ts
import { cosseno, type Embedder } from '../rag/embeddings.js';

/** Identificadores que precisam ser iguais para um acerto valer (números longos, códigos como P-1001). */
export const identificadores = (t: string) => (t.match(/\b[A-Za-z]{1,3}-\d{3,}\b|\b\d{4,}\b/g) ?? []).map(x => x.toUpperCase()).sort().join('|');

interface Entrada { pergunta: string; escopo: string; versaoBase: string; ids: string; vetor: number[]; resposta: string; criadoEm: number; acessos: number }

export class CacheSemantico {
  private itens: Entrada[] = []; acertos = 0; erros = 0;
  constructor(private emb: Embedder, private o: { limiar?: number; ttlMs?: number; max?: number; agora?: () => number } = {}) {}
  private agora() { return (this.o.agora ?? Date.now)(); }

  async buscar(pergunta: string, escopo: string, versaoBase: string): Promise<{ resposta: string; similaridade: number } | null> {
    const [q] = await this.emb.embed([pergunta]); const ids = identificadores(pergunta), t = this.agora(), ttl = this.o.ttlMs ?? 3_600_000, limiar = this.o.limiar ?? 0.92;
    let melhor: { e: Entrada; s: number } | null = null;
    for (const e of this.itens) {
      if (e.escopo !== escopo || e.versaoBase !== versaoBase || e.ids !== ids || t - e.criadoEm > ttl) continue;      // escopo, versão, identificadores e validade
      const s = cosseno(q, e.vetor); if (!melhor || s > melhor.s) melhor = { e, s };
    }
    if (melhor && melhor.s >= limiar) { melhor.e.acessos++; this.acertos++; return { resposta: melhor.e.resposta, similaridade: melhor.s }; }
    this.erros++; return null;
  }

  async guardar(pergunta: string, escopo: string, versaoBase: string, resposta: string) {
    const [vetor] = await this.emb.embed([pergunta]);
    this.itens.push({ pergunta, escopo, versaoBase, ids: identificadores(pergunta), vetor, resposta, criadoEm: this.agora(), acessos: 0 });
    const max = this.o.max ?? 1000;
    if (this.itens.length > max) { this.itens.sort((a, b) => b.criadoEm - a.criadoEm); this.itens.splice(max); }   // mantém os mais recentes
  }
  limpar(escopo?: string) { this.itens = escopo ? this.itens.filter(e => e.escopo !== escopo) : []; }
  get taxaAcerto() { const n = this.acertos + this.erros; return n ? this.acertos / n : 0; }
}

export async function comCacheSemantico(cache: CacheSemantico, ctx: { escopo: string; versaoBase: string; cacheavel: boolean }, pergunta: string, produzir: () => Promise<string>) {
  if (!ctx.cacheavel) return { resposta: await produzir(), origem: 'modelo' as const };
  const h = await cache.buscar(pergunta, ctx.escopo, ctx.versaoBase);
  if (h) return { resposta: h.resposta, origem: 'cache' as const, similaridade: h.similaridade };
  const resposta = await produzir(); await cache.guardar(pergunta, ctx.escopo, ctx.versaoBase, resposta);
  return { resposta, origem: 'modelo' as const };
}
