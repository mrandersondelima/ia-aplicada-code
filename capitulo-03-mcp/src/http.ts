// src/http.ts
import { createMcpExpressApp } from '@modelcontextprotocol/express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

function criarServidor(): McpServer {
  const server = new McpServer({ name: 'calc', version: '1.0.0' });
  server.registerTool(
    'somar',
    { description: 'Soma dois números', inputSchema: z.object({ a: z.number(), b: z.number() }) },
    async ({ a, b }) => ({ content: [{ type: 'text', text: String(a + b) }] })
  );
  return server;
}

const handler = createMcpHandler(criarServidor);   // fábrica chamada a cada requisição
const app = createMcpExpressApp();                  // express + JSON + proteção contra DNS rebinding
const node = toNodeHandler(handler);

app.all('/mcp', (req, res) => void node(req, res, req.body)); // passe req.body ao adaptador
app.listen(3000, () => console.error('MCP em http://127.0.0.1:3000/mcp'));
