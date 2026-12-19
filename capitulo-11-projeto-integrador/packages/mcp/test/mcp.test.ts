// packages/mcp/test/mcp.test.ts — servidor MCP real (SDK oficial) sobre HTTP, com chaves por inquilino.
// Execute: npx vitest run packages/mcp
import { describe, it, expect } from 'vitest';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { ArmazemEmMemoria, EmbeddingFalso, ModeloFalso } from '@baseviva/core';
import { criarAppMcp } from '../src/http.js';

const deps = { armazem: new ArmazemEmMemoria(), embedder: new EmbeddingFalso(), modelo: new ModeloFalso(() => '30 dias [1]'), precos: { entradaPorMilhao: 0.5, saidaPorMilhao: 2 } };
const chaves = { async resolver(k: string) { return k === 'bv_A' ? { tenantId: 'A' } : k === 'bv_B' ? { tenantId: 'B' } : undefined; } };

async function conectar(url: string, chave: string) {
  const c = new Client({ name: 'teste', version: '1.0.0' });
  await c.connect(new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers: { 'x-api-key': chave } } }));
  return c;
}

describe('MCP por HTTP', () => {
  it('lista ferramentas, isola inquilinos e rejeita chave inválida', async () => {
    const app = criarAppMcp(deps, chaves);
    await app.listen({ port: 0, host: '127.0.0.1' });
    const addr = app.server.address() as { port: number };
    const url = `http://127.0.0.1:${addr.port}/mcp`;
    try {
      const a = await conectar(url, 'bv_A');
      const nomes = (await a.listTools()).tools.map(t => t.name).sort();
      expect(nomes).toEqual(['adicionar_documento', 'buscar_documentos', 'listar_documentos', 'perguntar']);
      await a.callTool({ name: 'adicionar_documento', arguments: { titulo: 'Férias', texto: 'Os funcionários têm 30 dias de férias por ano.' } });
      const achouA: any = await a.callTool({ name: 'buscar_documentos', arguments: { consulta: 'dias de férias' } });
      expect(JSON.parse(achouA.content[0].text).length).toBeGreaterThan(0);
      const b = await conectar(url, 'bv_B');
      const achouB: any = await b.callTool({ name: 'buscar_documentos', arguments: { consulta: 'dias de férias' } });
      expect(JSON.parse(achouB.content[0].text)).toEqual([]);
      await expect(conectar(url, 'chave-errada')).rejects.toThrow();
      await a.close(); await b.close();
    } finally { await app.close(); }
  }, 20000);
});
