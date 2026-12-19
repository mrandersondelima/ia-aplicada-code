import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { llm } from './llm.js';   // devolve { tipo: 'texto', texto } ou { tipo: 'ferramenta', nome, argumentos }

const mcp = new Client({ name: 'agente', version: '1.0.0' });
await mcp.connect(new StreamableHTTPClientTransport(new URL(process.env.MCP_URL!)));
const { tools } = await mcp.listTools();

const historico: any[] = [{ role: 'user', content: 'Quanto a conta acme.com.br deve hoje?' }];
for (let passo = 0; passo < 6; passo++) {                // limite de passos: evita loop infinito
  const r = await llm.decidir(historico, tools);
  if (r.tipo === 'texto') { console.log(r.texto); break; }
  const saida = await mcp.callTool({ name: r.nome, arguments: r.argumentos });
  historico.push({ role: 'tool', name: r.nome, content: JSON.stringify(saida.content), erro: saida.isError === true });
}
await mcp.close();
