import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';

serveStdio(() => {
  const server = new McpServer({ name: 'calculadora', version: '1.0.0' });

  server.registerTool(
    'somar',
    {
      description: 'Soma dois números',
      inputSchema: z.object({ a: z.number(), b: z.number() })
    },
    async ({ a, b }) => ({ content: [{ type: 'text', text: String(a + b) }] })
  );

  return server;
});
