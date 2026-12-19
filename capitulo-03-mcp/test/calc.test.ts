// test/calc.test.ts
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

function criarServidor() {
  const server = new McpServer({ name: 'calc', version: '1.0.0' });
  server.registerTool(
    'somar',
    {
      description: 'Soma dois números',
      inputSchema: z.object({ a: z.number(), b: z.number() }),
      outputSchema: z.object({ soma: z.number() })
    },
    async ({ a, b }) => ({ content: [{ type: 'text', text: String(a + b) }], structuredContent: { soma: a + b } })
  );
  return server;
}

async function montar() {
  const handler = createMcpHandler(criarServidor);
  const transport = new StreamableHTTPClientTransport(new URL('http://teste.local/mcp'), {
    fetch: (url, init) => handler.fetch(new Request(url, init))
  });
  const client = new Client({ name: 'teste', version: '1.0.0' }, { versionNegotiation: { mode: 'auto' } });
  await client.connect(transport);
  return { client, async fechar() { await client.close(); await handler.close(); } };
}

describe('servidor calc', () => {
  let h: Awaited<ReturnType<typeof montar>>;
  beforeEach(async () => { h = await montar(); });
  afterEach(async () => { await h.fechar(); });

  it('soma', async () => {
    const r = await h.client.callTool({ name: 'somar', arguments: { a: 2, b: 3 } });
    assert.deepStrictEqual(r.structuredContent, { soma: 5 });
  });

  it('rejeita entrada inválida com isError', async () => {
    const r = await h.client.callTool({ name: 'somar', arguments: { a: 'dois', b: 3 } });
    assert.equal(r.isError, true);
  });
});
