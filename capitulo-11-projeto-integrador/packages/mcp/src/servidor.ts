// packages/mcp/src/servidor.ts
import { McpServer } from '@modelcontextprotocol/server';
import { ferramentasBaseViva, type DepsFerramentas } from '@baseviva/core';

/** Leia o inquilino do contexto autenticado; sem ele, recuse. */
function inquilinoDo(ctx: any): string {
  const t = ctx?.http?.authInfo?.extra?.tenantId;
  if (typeof t !== 'string' || !t) throw new Error('Não autenticado');
  return t;
}

export function criarServidorMcp(deps: DepsFerramentas) {
  const server = new McpServer({ name: 'baseviva', version: '0.2.0' });
  for (const f of ferramentasBaseViva(deps)) {
    server.registerTool(
      f.nome,
      {
        description: f.descricao,
        inputSchema: f.entrada as any,
        annotations: { readOnlyHint: f.somenteLeitura, destructiveHint: false, openWorldHint: false }
      },
      async (args: unknown, ctx: unknown) => {
        try {
          const saida = await f.executar(inquilinoDo(ctx), args as never);
          return { content: [{ type: 'text' as const, text: JSON.stringify(saida) }] };
        } catch (e) {
          // Erro útil ao modelo, sem vazar detalhes internos
          return { isError: true, content: [{ type: 'text' as const, text: `Falha: ${(e as Error).message}` }] };
        }
      }
    );
  }
  return server;
}
