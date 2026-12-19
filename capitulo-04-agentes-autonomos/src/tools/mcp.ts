// src/tools/mcp.ts
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { Toolbox } from '../ferramentas.js';
import * as z from 'zod/v4';

export async function adicionarFerramentasMcp(tb: Toolbox, url: string, token?: string) {
  const mcp = new Client({ name: 'agente', version: '1.0.0' }, { versionNegotiation: { mode: 'auto' } });
  await mcp.connect(new StreamableHTTPClientTransport(new URL(url), token ? { requestInit: { headers: { Authorization: `Bearer ${token}` } } } : undefined));
  const { tools } = await mcp.listTools();
  for (const t of tools) {
    tb.registrarBruto({
      nome: t.name, descricao: t.description ?? '', schema: t.inputSchema as Record<string, unknown>,
      executar: async args => {
        const r: any = await mcp.callTool({ name: t.name, arguments: args });
        const texto = (r.content ?? []).map((c: any) => c.type === 'text' ? c.text : '[conteúdo não textual]').join('\n');
        if (r.isError) throw new Error(texto);
        return texto;
      }
    });
  }
  return mcp;   // chame mcp.close() ao final
}
