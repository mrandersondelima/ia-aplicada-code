// src/bff.ts (back-end da UI)
import express from 'express';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const app = express();
app.use(express.json());
app.use(express.static('web'));

// Em produção o token viria da sessão do usuário autenticado (SSO), nunca de um campo do navegador.
const tokenDaSessao = (_req: express.Request) => 'token-ana';

async function comMcp<T>(token: string, fn: (c: Client) => Promise<T>): Promise<T> {
  const transport = new StreamableHTTPClientTransport(new URL('http://127.0.0.1:3000/mcp'), {
    requestInit: { headers: { Authorization: `Bearer ${token}` } }
  });
  const client = new Client({ name: 'bff', version: '1.0.0' }, { versionNegotiation: { mode: 'auto' } });
  await client.connect(transport);
  try { return await fn(client); } finally { await client.close(); }
}

app.get('/api/chamados', async (req, res) => {
  const r: any = await comMcp(tokenDaSessao(req), c => c.callTool({ name: 'listar-chamados', arguments: {} }));
  res.json({ texto: r.content?.[0]?.text ?? '', erro: r.isError === true });
});

app.post('/api/chamados', async (req, res) => {
  const { titulo, descricao, prioridade } = req.body ?? {};
  const r: any = await comMcp(tokenDaSessao(req), c => c.callTool({ name: 'abrir-chamado', arguments: { titulo, descricao, prioridade } }));
  res.status(r.isError ? 400 : 201).json({ texto: r.content?.[0]?.text ?? '' });
});

app.listen(4000, () => console.error('UI em http://127.0.0.1:4000'));
