// src/legado/estoque.ts (esqueleto)
import * as z from 'zod/v4';
import { McpServer } from '@modelcontextprotocol/server';
import { erp } from './adaptadorErp.js';        // encapsula o SOAP e devolve JSON

export function registrarEstoque(server: McpServer) {
  server.registerTool(
    'consultar-estoque',
    {
      description: 'Consulta saldo e prazo de reposição de um SKU. Somente leitura. Dados com até 5 minutos de atraso.',
      inputSchema: z.object({ sku: z.string().regex(/^[A-Z0-9-]{4,20}$/) })
    },
    async ({ sku }) => {
      const r = await erp.saldo(sku);               // com timeout e cache no adaptador
      if (!r) return { content: [{ type: 'text', text: `SKU ${sku} não encontrado.` }], isError: true };
      return { content: [{ type: 'text', text: `SKU ${sku}: ${r.disponivel} disponíveis; reposição em ${r.diasReposicao} dias.` }] };
    }
  );
}
