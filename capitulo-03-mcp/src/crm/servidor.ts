// src/crm/servidor.ts
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { crmApi } from './crmApi.js';   // cliente HTTP da API oficial do CRM

export function criarServidorCrm(): McpServer {
  const server = new McpServer({ name: 'crm', version: '1.2.0' });

  server.registerTool(
    'buscar-conta',
    {
      description:
        'Busca uma conta de cliente no CRM por nome ou domínio. Devolve até 5 resultados com ID, nome, plano e responsável. ' +
        'Use antes de qualquer outra ferramenta que exija o ID da conta.',
      inputSchema: z.object({
        consulta: z.string().min(2).describe('Nome da empresa ou domínio, ex.: acme.com.br')
      }),
      outputSchema: z.object({
        contas: z.array(z.object({ id: z.string(), nome: z.string(), plano: z.string(), responsavel: z.string() }))
      })
    },
    async ({ consulta }, ctx) => {
      const usuario = ctx.http?.authInfo?.clientId ?? 'desconhecido';
      const contas = await crmApi.buscarContas(consulta, { limite: 5, solicitante: usuario });
      return {
        content: [{ type: 'text', text: contas.map(c => `${c.id} | ${c.nome} | ${c.plano}`).join('\n') || 'Nada encontrado.' }],
        structuredContent: { contas }
      };
    }
  );

  server.registerTool(
    'registrar-nota',
    {
      description: 'Registra uma nota de texto na conta (escrita reversível; a nota pode ser apagada por um humano).',
      inputSchema: z.object({ contaId: z.string(), nota: z.string().min(3).max(2000) })
    },
    async ({ contaId, nota }, ctx) => {
      const autor = ctx.http?.authInfo?.clientId ?? 'desconhecido';
      const id = await crmApi.criarNota(contaId, nota, { autor, origem: 'assistente-ia' });
      return { content: [{ type: 'text', text: `Nota ${id} registrada.` }] };
    }
  );

  return server;
}
