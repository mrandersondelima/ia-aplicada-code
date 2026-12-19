// packages/core/src/rag/armazem-memoria.ts
import type { Achado, ArmazemVetorial, DocumentoRegistro, TrechoArmazenado } from './tipos.js';
import { produtoEscalar } from './falsos.js';

/** Assume vetores normalizados: a similaridade do cosseno é o produto escalar. */
export class ArmazemEmMemoria implements ArmazemVetorial {
  protected docs = new Map<string, DocumentoRegistro>();     // protected: ArmazemEmArquivo (herdeiro) precisa gravar/ler
  protected trechos: TrechoArmazenado[] = [];

  async documentoPorHash(tenantId: string, hash: string) {
    return [...this.docs.values()].find(d => d.tenantId === tenantId && d.hash === hash);
  }
  async inserirDocumento(doc: DocumentoRegistro, ts: TrechoArmazenado[]) {
    if (ts.some(t => t.tenantId !== doc.tenantId)) throw new Error('Trecho de outro inquilino');
    this.docs.set(doc.id, doc);
    this.trechos.push(...ts);
  }
  async buscar(tenantId: string, consulta: number[], k: number): Promise<Achado[]> {
    return this.trechos
      .filter(t => t.tenantId === tenantId)
      .map(t => ({ id: t.id, documentoId: t.documentoId, titulo: t.titulo, posicao: t.posicao, texto: t.texto, score: produtoEscalar(consulta, t.embedding) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, k);
  }
  async removerDocumento(tenantId: string, documentoId: string) {
    const d = this.docs.get(documentoId);
    if (!d || d.tenantId !== tenantId) return 0;
    this.docs.delete(documentoId);
    const antes = this.trechos.length;
    this.trechos = this.trechos.filter(t => t.documentoId !== documentoId);
    return antes - this.trechos.length;
  }
  async listarDocumentos(tenantId: string) {
    return [...this.docs.values()].filter(d => d.tenantId === tenantId);
  }
}
