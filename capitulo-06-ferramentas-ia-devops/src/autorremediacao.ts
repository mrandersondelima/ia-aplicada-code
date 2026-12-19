// src/autorremediacao.ts
export interface Playbook {
  id: string; alerta: string; nivel: 1 | 2 | 3;
  escopo: { ambientes: string[]; namespacesProibidos: string[] };
  limites: { maxPorHora: number; maxPorDia: number };
  precondicoes: string[];
  mitigar(ctx: Contexto): Promise<{ desfazer?: () => Promise<void>; descricao: string }>;
  validar(ctx: Contexto): Promise<boolean>; janelaValidacaoMin: number;
}
export interface Contexto { alerta: { nome: string; ambiente: string; namespace: string; pod?: string }; dryRun: boolean }

export interface Ambiente {
  agora(): number; dormir(ms: number): Promise<void>;
  precondicaoOk(nome: string, ctx: Contexto): Promise<boolean>;
  historico(playbookId: string, desdeMs: number): Promise<number>;     // execuções recentes
  auditar(e: Record<string, unknown>): Promise<void>;
  escalonar(motivo: string, ctx: Contexto, detalhes: unknown): Promise<void>;
  pedirAprovacao(pb: Playbook, ctx: Contexto): Promise<boolean>;
  desligadoGlobalmente(): Promise<boolean>;                              // "kill switch"
}

export async function tratarAlerta(pb: Playbook, ctx: Contexto, env: Ambiente): Promise<'resolvido' | 'escalonado' | 'ignorado' | 'dry-run'> {
  const reg = (evento: string, extra: object = {}) => env.auditar({ evento, playbook: pb.id, alerta: ctx.alerta, quando: new Date(env.agora()).toISOString(), ...extra });

  if (await env.desligadoGlobalmente()) { await reg('desligado-globalmente'); await env.escalonar('Auto-remediação desligada', ctx, {}); return 'escalonado'; }
  if (!pb.escopo.ambientes.includes(ctx.alerta.ambiente) || pb.escopo.namespacesProibidos.includes(ctx.alerta.namespace)) { await reg('fora-de-escopo'); await env.escalonar('Fora do escopo do playbook', ctx, {}); return 'escalonado'; }

  // limites de taxa: evita loops de remédia
  const hora = await env.historico(pb.id, 3_600_000), dia = await env.historico(pb.id, 86_400_000);
  if (hora >= pb.limites.maxPorHora || dia >= pb.limites.maxPorDia) { await reg('limite-excedido', { hora, dia }); await env.escalonar('Limite de execuções automáticas atingido: o problema persiste ou é recorrente', ctx, { hora, dia }); return 'escalonado'; }

  for (const p of pb.precondicoes) if (!(await env.precondicaoOk(p, ctx))) { await reg('precondicao-falhou', { precondicao: p }); await env.escalonar(`Pré-condição não atendida: ${p}`, ctx, {}); return 'escalonado'; }

  if (pb.nivel === 3) { await reg('apenas-diagnostico'); await env.escalonar('Playbook de nível 3: sem ação automática', ctx, {}); return 'escalonado'; }
  if (ctx.dryRun) { await reg('dry-run'); return 'dry-run'; }
  if (pb.nivel === 2 && !(await env.pedirAprovacao(pb, ctx))) { await reg('aprovacao-negada-ou-expirada'); await env.escalonar('Sem aprovação', ctx, {}); return 'escalonado'; }

  const acao = await pb.mitigar(ctx);
  await reg('mitigacao-executada', { descricao: acao.descricao });

  const fim = env.agora() + pb.janelaValidacaoMin * 60_000;
  while (env.agora() < fim) {                                         // valida durante a janela, com sondagens
    if (await pb.validar(ctx)) { await reg('validado'); return 'resolvido'; }
    await env.dormir(30_000);
  }
  if (acao.desfazer) { await acao.desfazer(); await reg('desfeito'); }
  await reg('validacao-falhou');
  await env.escalonar('A mitigação não resolveu dentro da janela', ctx, { acao: acao.descricao });
  return 'escalonado';
}
