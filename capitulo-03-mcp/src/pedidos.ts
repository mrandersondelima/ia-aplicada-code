// src/pedidos.ts (exemplo com SQLite via node:sqlite, disponível no Node 22+)
import { DatabaseSync } from 'node:sqlite';
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

const db = new DatabaseSync('loja.db', { readOnly: true }); // conexão só de leitura

export function registrarPedidos(server: McpServer) {
  const consulta = db.prepare(
    `SELECT id, status, total_centavos, criado_em
       FROM pedidos WHERE cliente_id = ? ORDER BY criado_em DESC LIMIT ?`
  );

  server.registerTool(
    'listar-pedidos-do-cliente',
    {
      description: 'Lista os pedidos mais recentes de um cliente (somente leitura).',
      inputSchema: z.object({
        clienteId: z.number().int().positive(),
        limite: z.number().int().min(1).max(20).default(5)
      })
    },
    async ({ clienteId, limite }) => {
      const linhas = consulta.all(clienteId, limite) as any[];
      if (linhas.length === 0) {
        return { content: [{ type: 'text', text: 'Nenhum pedido encontrado.' }] };
      }
      const texto = linhas
        .map(p => `#${p.id} ${p.status} R$ ${(p.total_centavos / 100).toFixed(2)} (${p.criado_em})`)
        .join('\n');
      return { content: [{ type: 'text', text: texto }] };
    }
  );
}
