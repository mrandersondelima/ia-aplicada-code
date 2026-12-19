// src/cliente.ts
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const client = new Client({ name: 'meu-cliente', version: '1.0.0' });
const transport = new StreamableHTTPClientTransport(new URL('http://127.0.0.1:3000/mcp'));
await client.connect(transport);

const { tools } = await client.listTools();           // todas as páginas, agregadas
console.log(tools.map(t => t.name));

const r = await client.callTool({ name: 'somar', arguments: { a: 2, b: 3 } });
if (r.isError) throw new Error(JSON.stringify(r.content));
console.log(r.content);                                // [{ type: 'text', text: '5' }]

await client.close();
