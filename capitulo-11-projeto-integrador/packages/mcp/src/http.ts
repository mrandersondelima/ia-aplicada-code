// packages/mcp/src/http.ts  (servindo por Streamable HTTP com Fastify)
import { createMcpFastifyApp } from '@modelcontextprotocol/fastify';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler } from '@modelcontextprotocol/server';
import type { DepsFerramentas } from '@baseviva/core';
import { criarServidorMcp } from './servidor.js';

// o contrato de chaves é o mesmo da API (ChavesDeApi, packages/api/src/seguranca.ts); aqui basta a forma
export interface ChavesDeApi { resolver(chave: string): Promise<{ tenantId: string } | undefined> }

export function criarAppMcp(deps: DepsFerramentas, chaves: ChavesDeApi) {
  const mcp = toNodeHandler(createMcpHandler(() => criarServidorMcp(deps))); // servidor novo a cada requisição
  const app = createMcpFastifyApp(); // protege contra DNS rebinding por padrão
  app.all('/mcp', async (request, reply) => {
    const chave = String(request.headers['x-api-key'] ?? '');
    const r = await chaves.resolver(chave);
    if (!r) return reply.status(401).send({ tipo: 'nao_autenticado', titulo: 'Chave inválida' });
    // O adaptador repassa `auth` da requisição Node como ctx.http.authInfo
    const raw = Object.assign(request.raw, { auth: { token: 'redigido', clientId: r.tenantId, scopes: ['baseviva'], extra: { tenantId: r.tenantId } } });
    return mcp(raw, reply.raw, request.body);
  });
  return app;
}
