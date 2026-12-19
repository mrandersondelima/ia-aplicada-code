// src/servicos/ia.mjs
import { z } from 'zod';
import { analisarTicket } from '../llm/prompts/analisar-ticket.v1.mjs';

const Resultado = z.object({
  categoria: z.enum(['cobranca', 'tecnico', 'duvida', 'cancelamento', 'outro']),
  urgencia: z.number().int().min(1).max(5),
  sentimento: z.enum(['positivo', 'neutro', 'negativo']),
  resposta_sugerida: z.string().min(1).max(1200),
});

export function criarServicoIA({ llm, tickets }) {
  return {
    async analisar(ticketId, usuario) {
      const ticket = await tickets.buscar(ticketId);
      if (!ticket) throw Object.assign(new Error('ticket não encontrado'), { status: 404 });
      if (ticket.donoId !== usuario.sub && usuario.papel !== 'agente')
        throw Object.assign(new Error('sem permissão'), { status: 403 });   // AUTORIZAÇÃO antes do LLM

      const bruto = await llm.json({
        usuarioId: usuario.sub,
        system: analisarTicket.system,
        usuario: analisarTicket.usuario({ assunto: ticket.assunto, corpo: ticket.corpo.slice(0, 6000) }),
        schema: analisarTicket.schema, nomeSchema: analisarTicket.nomeSchema,
      });

      const r = Resultado.parse(bruto);               // validação própria, além do schema do provedor
      // regra de negócio em CÓDIGO, não no prompt:
      if (r.categoria === 'cancelamento' && r.sentimento === 'negativo') r.urgencia = Math.max(r.urgencia, 4);

      return { ...r, meta: { prompt: `${analisarTicket.id}@v${analisarTicket.versao}` } };
    },
  };
}
