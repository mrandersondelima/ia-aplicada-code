// src/cep.ts
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';

export function registrarCep(server: McpServer) {
  server.registerTool(
    'consultar-cep',
    {
      description:
        'Consulta o endereço de um CEP brasileiro. Use quando o usuário informar um CEP. ' +
        'Não use para buscar CEP a partir de endereço.',
      inputSchema: z.object({
        cep: z.string().regex(/^\d{8}$/, 'Informe 8 dígitos, sem traço. Ex.: 01310100')
      }),
      outputSchema: z.object({
        logradouro: z.string(), bairro: z.string(),
        cidade: z.string(), uf: z.string()
      })
    },
    async ({ cep }) => {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      if (!r.ok) {
        return { content: [{ type: 'text', text: `ViaCEP respondeu HTTP ${r.status}.` }], isError: true };
      }
      const d = (await r.json()) as any;
      if (d.erro) {
        return { content: [{ type: 'text', text: `CEP ${cep} não encontrado.` }], isError: true };
      }
      const saida = { logradouro: d.logradouro, bairro: d.bairro, cidade: d.localidade, uf: d.uf };
      return {
        content: [{ type: 'text', text: `${saida.logradouro}, ${saida.bairro}, ${saida.cidade}-${saida.uf}` }],
        structuredContent: saida
      };
    }
  );
}
