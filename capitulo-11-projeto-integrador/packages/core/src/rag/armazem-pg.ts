// packages/core/src/rag/armazem-pg.ts  (esboço)
import pg from 'pg';
import type { Achado, ArmazemVetorial, DocumentoRegistro, TrechoArmazenado } from './tipos.js';

const literalVetor = (v: number[]) => `[${v.join(',')}]`;

export class ArmazemPg implements ArmazemVetorial {
  constructor(private pool: pg.Pool) {}

  private async comInquilino<T>(tenantId: string, fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
    const c = await this.pool.connect();
    try {
      await c.query('BEGIN');
      await c.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
      const r = await fn(c);
      await c.query('COMMIT');
      return r;
    } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  }

  buscar(tenantId: string, consulta: number[], k: number): Promise<Achado[]> {
    return this.comInquilino(tenantId, async c => {
      const r = await c.query(
        `SELECT t.id, t.documento_id, d.titulo, t.posicao, t.texto, 1 - (t.embedding <=> $1::vector) AS score
           FROM trechos t JOIN documentos d ON d.id = t.documento_id
          ORDER BY t.embedding <=> $1::vector LIMIT $2`,
        [literalVetor(consulta), k]);
      return r.rows.map(x => ({ id: x.id, documentoId: x.documento_id, titulo: x.titulo, posicao: x.posicao, texto: x.texto, score: Number(x.score) }));
    });
  }
  // documentoPorHash, inserirDocumento (INSERT em documentos e trechos), removerDocumento (DELETE ... CASCADE)
  // e listarDocumentos seguem o mesmo padrão: exercício da Unidade 3.
  documentoPorHash(): Promise<DocumentoRegistro | undefined> { throw new Error('a implementar'); }
  inserirDocumento(_d: DocumentoRegistro, _t: TrechoArmazenado[]): Promise<void> { throw new Error('a implementar'); }
  removerDocumento(): Promise<number> { throw new Error('a implementar'); }
  listarDocumentos(): Promise<DocumentoRegistro[]> { throw new Error('a implementar'); }
}
