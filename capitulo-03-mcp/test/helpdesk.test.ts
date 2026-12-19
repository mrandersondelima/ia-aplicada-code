// test/helpdesk.test.ts
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { criarServidor } from '../src/servidor.js';

async function montar() {
  process.env.DEV_USER = 'ana';        // identidade de teste (sem HTTP real)
  const handler = createMcpHandler(criarServidor);
  const transport = new StreamableHTTPClientTransport(new URL('http://teste.local/mcp'), {
    fetch: (url, init) => handler.fetch(new Request(url, init))
  });
  const client = new Client({ name: 'teste', version: '1.0.0' }, { versionNegotiation: { mode: 'auto' } });
  await client.connect(transport);
  return { client, async fechar() { await client.close(); await handler.close(); } };
}

describe('helpdesk', () => {
  let h: Awaited<ReturnType<typeof montar>>;
  beforeEach(async () => { h = await montar(); });
  afterEach(async () => { await h.fechar(); });

  it('lista as ferramentas esperadas', async () => {
    const { tools } = await h.client.listTools();
    assert.deepEqual(tools.map(t => t.name).sort(), ['abrir-chamado', 'listar-chamados', 'resolver-chamado']);
  });

  it('ana vê só os próprios chamados', async () => {
    const r: any = await h.client.callTool({ name: 'listar-chamados', arguments: {} });
    assert.match(r.content[0].text, /Impressora/);
    assert.doesNotMatch(r.content[0].text, /VPN/);
  });

  it('não resolve chamado de outro usuário', async () => {
    const r: any = await h.client.callTool({ name: 'resolver-chamado', arguments: { id: 2 } });
    assert.equal(r.isError, true);
  });

  it('rejeita título curto', async () => {
    const r: any = await h.client.callTool({ name: 'abrir-chamado', arguments: { titulo: 'a', descricao: 'bbbbbb' } });
    assert.equal(r.isError, true);
  });
});
