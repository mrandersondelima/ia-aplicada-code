// src/agentes/ferramentas-loja.ts
import * as z from 'zod/v4';
import { Caixa } from './ferramentas.js';

const PEDIDOS: Record<string, { cliente: string; status: string; previsao: string; total: number }> = {
  'P-1001': { cliente: 'ana', status: 'em transporte', previsao: '2026-12-22', total: 249.9 },
  'P-1002': { cliente: 'bruno', status: 'entregue', previsao: '2026-12-10', total: 89.0 }
};

export function caixaDaLoja() {
  return new Caixa()
    .registrar({ nome: 'consultar_pedido', descricao: 'Consulta o status de um pedido do cliente atual pelo número (formato P-1234).', efeito: 'leitura',
      esquema: z.object({ numero: z.string().regex(/^P-\d{4}$/) }),
      executar: async ({ numero }, ctx) => {
        const p = PEDIDOS[numero]; if (!p || p.cliente !== ctx.usuario) throw new Error('Pedido não encontrado para este cliente');      // não revela existência de pedidos alheios
        return { numero, status: p.status, previsao: p.previsao };
      } })
    .registrar({ nome: 'abrir_chamado', descricao: 'Abre um chamado para a equipe de atendimento humano.', efeito: 'escrita',
      esquema: z.object({ assunto: z.string().min(5).max(120), detalhe: z.string().min(5).max(1000) }),
      executar: async (a, ctx) => ({ chamado: `CH-${Math.floor(Math.random() * 9000 + 1000)}`, assunto: a.assunto, cliente: ctx.usuario }) });
}
