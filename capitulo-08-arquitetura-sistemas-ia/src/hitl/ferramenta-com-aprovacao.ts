// src/hitl/ferramenta-com-aprovacao.ts
import type { Ferramenta, ContextoFerramenta } from '../agentes/ferramentas.js';
import { avaliarPolitica, type Acao } from './politica.js';
import type { PortaDeAprovacao } from './aprovacao.js';

/**
 * Obs.: a permissão `escrever:<nome>` no contexto do agente significa apenas "pode PROPOR".
 * A execução real ocorre pelo `executor` que o SISTEMA passa à porta, depois da aprovação, e não pelo agente.
 */
export function comAprovacao<A>(f: Ferramenta<A, unknown>, o: {
  porta: PortaDeAprovacao; paraAcao: (args: A, ctx: ContextoFerramenta) => Acao; motivo: (args: A) => string; evidencias?: (args: A) => string[];
}): Ferramenta<A, unknown> {
  return { ...f, async executar(args, ctx) {
    const acao = o.paraAcao(args, ctx);
    const { decisao, regras } = avaliarPolitica(acao);
    if (decisao === 'proibido') throw new Error('Ação não permitida pela política');
    if (decisao === 'automatico') return f.executar(args, ctx);
    const p = o.porta.propor(acao, { solicitante: `agente:${ctx.usuario}`, motivo: o.motivo(args), evidencias: o.evidencias?.(args), exigidas: decisao === 'aprovacao-dupla' ? 2 : 1 });
    return { pendente: true, propostaId: p.id, regras, mensagem: 'A solicitação foi enviada para aprovação de um atendente. O cliente será avisado do resultado.' };
  } };
}

/** Executor que o sistema usa DEPOIS da aprovação. Recria o contexto com a permissão de escrita concedida pela aprovação. */
export const executorDe = <A>(f: Ferramenta<A, unknown>) => (a: Acao) =>
  f.executar(a.parametros as A, { usuario: a.usuario, permissoes: new Set([`escrever:${f.nome}`]) });
