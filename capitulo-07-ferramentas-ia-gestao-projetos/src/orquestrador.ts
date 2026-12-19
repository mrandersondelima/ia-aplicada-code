// src/orquestrador.ts
import type { Trilha } from './governanca/auditoria.js';

export interface Comando {
  nome: string; descricao: string;
  efeitoExterno: boolean;                                   // cria tickets, envia mensagens, etc.
  executar: (args: Record<string, string | boolean>, ctx: Contexto) => Promise<string>;
}
export interface Contexto { usuario: string; trilha: Trilha; hoje: string; confirmou: boolean }

export async function rodar(cmds: Comando[], nome: string, args: Record<string, string | boolean>, ctx: Contexto): Promise<string> {
  const c = cmds.find(x => x.nome === nome);
  if (!c) return `Comando desconhecido: ${nome}\nDisponíveis: ${cmds.map(x => x.nome).join(', ')}`;
  if (c.efeitoExterno && !ctx.confirmou) {
    ctx.trilha.registrar({ em: new Date().toISOString(), ator: { tipo: 'sistema', id: 'orquestrador', acionadoPor: ctx.usuario }, acao: nome, alvo: 'n/a', resultado: 'negado', motivo: 'faltou confirmação' });
    return `"${nome}" tem efeito externo. Revise a prévia e rode de novo com --confirmo.`;
  }
  try {
    const saida = await c.executar(args, ctx);
    ctx.trilha.registrar({ em: new Date().toISOString(), ator: { tipo: 'sistema', id: 'orquestrador', acionadoPor: ctx.usuario }, acao: nome, alvo: String(args.alvo ?? 'n/a'), resultado: 'ok', aprovadoPor: c.efeitoExterno ? ctx.usuario : undefined });
    return saida;
  } catch (e) {
    ctx.trilha.registrar({ em: new Date().toISOString(), ator: { tipo: 'sistema', id: 'orquestrador', acionadoPor: ctx.usuario }, acao: nome, alvo: String(args.alvo ?? 'n/a'), resultado: 'erro', motivo: (e as Error).message.slice(0, 200) });
    return `Erro em "${nome}": ${(e as Error).message}`;
  }
}
