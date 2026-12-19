// src/ferramentas/chamados.ts
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { servicoChamados } from '../servicos/chamados.js';

function quemE(ctx: any): string | undefined {
  return ctx?.http?.authInfo?.clientId ?? (process.env.DEV_USER || undefined);
}
const erro = (texto: string) => ({ content: [{ type: 'text' as const, text: texto }], isError: true });

export function registrarChamados(server: McpServer) {
  server.registerTool(
    'listar-chamados',
    {
      description: 'Lista os chamados do usuário autenticado. Filtro opcional por status. Somente leitura.',
      inputSchema: z.object({ status: z.enum(['aberto', 'em_andamento', 'resolvido']).optional() })
    },
    async ({ status }, ctx) => {
      const eu = quemE(ctx);
      if (!eu) return erro('Não autenticado.');
      const lista = servicoChamados.listar(eu, status);
      if (!lista.length) return { content: [{ type: 'text', text: 'Nenhum chamado.' }] };
      return { content: [{ type: 'text', text: lista.map(c => `#${c.id} [${c.status}] ${c.titulo} (${c.prioridade})`).join('\n') }] };
    }
  );

  server.registerTool(
    'abrir-chamado',
    {
      description: 'Abre um chamado novo para o usuário autenticado. Use quando o usuário pedir ajuda com um problema. Não abra duplicatas: liste antes.',
      inputSchema: z.object({
        titulo: z.string().min(5).max(120),
        descricao: z.string().min(5).max(2000),
        prioridade: z.enum(['baixa', 'media', 'alta']).default('media')
      })
    },
    async (dados, ctx) => {
      const eu = quemE(ctx);
      if (!eu) return erro('Não autenticado.');
      const c = servicoChamados.criar(eu, dados);
      return { content: [{ type: 'text', text: `Chamado #${c.id} aberto: ${c.titulo}` }], structuredContent: { id: c.id } };
    }
  );

  server.registerTool(
    'resolver-chamado',
    {
      description: 'Marca um chamado do usuário como resolvido. Ação que muda dados: confirme com o usuário antes de usar.',
      inputSchema: z.object({ id: z.number().int().positive() })
    },
    async ({ id }, ctx) => {
      const eu = quemE(ctx);
      if (!eu) return erro('Não autenticado.');
      const c = servicoChamados.resolver(eu, id);
      return c ? { content: [{ type: 'text', text: `Chamado #${id} resolvido.` }] } : erro(`Chamado #${id} não encontrado.`);
    }
  );
}
