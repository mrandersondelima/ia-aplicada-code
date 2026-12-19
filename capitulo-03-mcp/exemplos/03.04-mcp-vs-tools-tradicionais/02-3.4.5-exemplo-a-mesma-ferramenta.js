import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';

const cliente = new Client({ name: 'meu-agente', version: '1.0.0' });
await cliente.connect(new StreamableHTTPClientTransport(new URL('http://localhost:3000/mcp')));

const { tools } = await cliente.listTools();
// converte para o formato do provedor atual (adaptador de poucas linhas):
const paraProvedor = tools.map(t => ({
  name: t.name,
  description: t.description,
  input_schema: t.inputSchema   // o nome do campo muda conforme o provedor
}));

// quando o modelo pedir a ferramenta:
const resultado = await cliente.callTool({ name: 'consultar-cep', arguments: { cep: '01310100' } });
console.log(resultado.isError ? 'falhou' : resultado.content);
