// src/servidor.ts
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { registrarChamados } from './ferramentas/chamados.js';

export function criarServidor(): McpServer {
  const server = new McpServer({ name: 'helpdesk', version: '1.0.0' });
  registrarChamados(server);

  server.registerResource(
    'politica-sla',
    'helpdesk://politicas/sla',
    { title: 'Política de SLA', description: 'Prazos de atendimento por prioridade', mimeType: 'text/markdown' },
    async uri => ({ contents: [{ uri: uri.href, text: '# SLA\n- alta: 4h\n- média: 1 dia útil\n- baixa: 3 dias úteis' }] })
  );

  server.registerPrompt(
    'triagem',
    {
      title: 'Triagem de problema',
      description: 'Ajuda a descrever um problema de TI antes de abrir chamado.',
      argsSchema: z.object({ problema: z.string().describe('O que está acontecendo') })
    },
    ({ problema }) => ({
      messages: [{
        role: 'user',
        content: { type: 'text', text: `Faça até 3 perguntas para entender este problema de TI e sugira prioridade conforme o SLA:\n\n${problema}` }
      }]
    })
  );
  return server;
}
