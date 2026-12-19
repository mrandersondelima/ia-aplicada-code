// packages/api/src/mcp-cliente.ts
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

export async function listarFerramentasMcp(urlMcp: string, chaveDoInquilino: string) {
  const client = new Client({ name: 'baseviva-bff', version: '0.3.0' });
  const transporte = new StreamableHTTPClientTransport(new URL(urlMcp), {
    requestInit: { headers: { 'x-api-key': chaveDoInquilino } }
  });
  await client.connect(transporte);
  try {
    const { tools } = await client.listTools();
    return tools.map(t => ({ nome: t.name, descricao: t.description ?? '', somenteLeitura: t.annotations?.readOnlyHint === true }));
  } finally {
    await client.close();
  }
}
