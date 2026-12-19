// src/agente.ts
import Anthropic from '@anthropic-ai/sdk';          // npm install @anthropic-ai/sdk
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const MODELO = process.env.MODELO ?? 'claude-sonnet-5-5';   // confirme o nome atual na documentação
const anthropic = new Anthropic();                  // lê ANTHROPIC_API_KEY do ambiente

export async function perguntar(pergunta: string, tokenMcp: string): Promise<string> {
  const mcp = new Client({ name: 'agente', version: '1.0.0' }, { versionNegotiation: { mode: 'auto' } });
  await mcp.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:3000/mcp'), {
    requestInit: { headers: { Authorization: `Bearer ${tokenMcp}` } }
  }));
  try {
    const { tools } = await mcp.listTools();
    const ferramentas = tools.map(t => ({ name: t.name, description: t.description ?? '', input_schema: t.inputSchema as any }));

    const msgs: any[] = [{ role: 'user', content: pergunta }];
    for (let passo = 0; passo < 6; passo++) {
      const r = await anthropic.messages.create({ model: MODELO, max_tokens: 1024, tools: ferramentas, messages: msgs });
      msgs.push({ role: 'assistant', content: r.content });
      const usos = r.content.filter((b: any) => b.type === 'tool_use');
      if (usos.length === 0) return r.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('\n');

      const resultados = [];
      for (const u of usos as any[]) {
        const saida: any = await mcp.callTool({ name: u.name, arguments: u.input });
        resultados.push({ type: 'tool_result', tool_use_id: u.id, is_error: saida.isError === true,
          content: saida.content.map((c: any) => c.type === 'text' ? c.text : '[conteúdo não textual]').join('\n') });
      }
      msgs.push({ role: 'user', content: resultados });
    }
    return 'Limite de passos atingido.';
  } finally { await mcp.close(); }
}

// uso: console.log(await perguntar('Abra um chamado de alta prioridade: o e-mail não sincroniza', 'token-ana'));
