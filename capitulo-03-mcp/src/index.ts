// src/index.ts
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';

function criarServidor(): McpServer {
  const server = new McpServer({ name: 'calc', version: '1.0.0' });

  server.registerTool(
    'somar',
    {
      description: 'Soma dois números e devolve o resultado.',
      inputSchema: z.object({ a: z.number(), b: z.number() }),
      outputSchema: z.object({ soma: z.number() })
    },
    async ({ a, b }) => ({
      content: [{ type: 'text', text: String(a + b) }],
      structuredContent: { soma: a + b }
    })
  );

  return server;
}

void serveStdio(criarServidor);
console.error('calc MCP server em stdio'); // logs sempre em stderr
