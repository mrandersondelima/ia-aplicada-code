import { McpServer, ResourceTemplate } from '@modelcontextprotocol/server';

server.registerResource(
  'politica-reembolso',
  'docs://politicas/reembolso',
  { title: 'Política de reembolso', description: 'Texto vigente da política', mimeType: 'text/markdown' },
  async uri => ({ contents: [{ uri: uri.href, text: '# Reembolso\nPrazo de 7 dias...' }] })
);

server.registerResource(
  'perfil-cliente',
  new ResourceTemplate('clientes://{id}/perfil', { list: undefined }),
  { title: 'Perfil do cliente', mimeType: 'application/json' },
  async (uri, { id }) => ({
    contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify({ id }) }]
  })
);
