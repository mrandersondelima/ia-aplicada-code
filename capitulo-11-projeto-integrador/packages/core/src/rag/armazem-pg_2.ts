// packages/core/src/rag/armazem-pg.ts
import type { Pool, PoolClient } from 'pg';
import type { Achado, ArmazemVetorial, DocumentoRegistro, TrechoArmazenado } from './tipos.js';

const literal = (v: number[]) => `[${v.join(',')}]`; // formato aceito pelo pgvector

export class ArmazemPg implements ArmazemVetorial {
  constructor(private pool: Pool) {}

  /** Executa f dentro de uma transação com o inquilino definido (RLS). */
  private async comInquilino<T>(tenantId: string, f: (c: PoolClient) => Promise<T>): Promise<T> {
    const c = await this.pool.connect();
    try {
      await c.query('BEGIN');
      await c.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
      const r = await f(c);
      await c.query('COMMIT');
      return r;
    } catch (e) {
      await c.query('ROLLBACK');
      throw e;
    } finally {
      c.release();
    }
  }

  async documentoPorHash(tenantId: string, hash: string): Promise<DocumentoRegistro | undefined> {
    return this.comInquilino(tenantId, async c => {
      const r = await c.query('SELECT id, tenant_id, titulo, hash FROM documentos WHERE tenant_id = $1 AND hash = $2', [tenantId, hash]);
      const x = r.rows[0];
      return x ? { id: x.id as string, tenantId: x.tenant_id as string, titulo: x.titulo as string, hash: x.hash as string } : undefined;
    });
  }

  async inserirDocumento(doc: DocumentoRegistro, trechos: TrechoArmazenado[]): Promise<void> {
    if (trechos.some(t => t.tenantId !== doc.tenantId)) throw new Error('Trecho de outro inquilino');
    await this.comInquilino(doc.tenantId, async c => {
      await c.query('INSERT INTO documentos (id, tenant_id, titulo, hash) VALUES ($1, $2, $3, $4)', [doc.id, doc.tenantId, doc.titulo, doc.hash]);
      for (const t of trechos) {   // o id do trecho é gerado pelo banco (bigserial)
        await c.query(
          'INSERT INTO trechos (tenant_id, documento_id, posicao, texto, embedding) VALUES ($1, $2, $3, $4, $5::vector)',
          [doc.tenantId, doc.id, t.posicao, t.texto, literal(t.embedding)]
        );
      }
    });
  }

  async buscar(tenantId: string, vetor: number[], k: number): Promise<Achado[]> {
    return this.comInquilino(tenantId, async c => {
      const r = await c.query(
        `SELECT t.id, t.texto, t.posicao, d.id AS documento_id, d.titulo,
                1 - (t.embedding <=> $2::vector) AS score
           FROM trechos t JOIN documentos d ON d.id = t.documento_id
          WHERE t.tenant_id = $1
          ORDER BY t.embedding <=> $2::vector
          LIMIT $3`,
        [tenantId, literal(vetor), k]
      );
      return r.rows.map(x => ({ id: String(x.id), texto: x.texto as string, posicao: x.posicao as number, documentoId: x.documento_id as string, titulo: x.titulo as string, score: Number(x.score) }));
    });
  }

  async removerDocumento(tenantId: string, id: string) {
    return this.comInquilino(tenantId, async c => {
      const r = await c.query('DELETE FROM documentos WHERE tenant_id = $1 AND id = $2', [tenantId, id]);
      return r.rowCount ?? 0;
    });
  }

  async listarDocumentos(tenantId: string): Promise<DocumentoRegistro[]> {
    return this.comInquilino(tenantId, async c => {
      const r = await c.query('SELECT id, tenant_id, titulo, hash FROM documentos WHERE tenant_id = $1 ORDER BY criado_em', [tenantId]);
      return r.rows.map(x => ({ id: x.id as string, tenantId: x.tenant_id as string, titulo: x.titulo as string, hash: x.hash as string }));
    });
  }
}
