// src/multi/tarefas.ts
export type StatusTarefa = 'na-fila' | 'executando' | 'concluida' | 'falhou' | 'cancelada';
export interface Tarefa { id: string; status: StatusTarefa; criadaEm: string; atualizadaEm: string; etapaAtual?: string; resultado?: unknown; erro?: string; checkpoint?: Record<string, unknown> }

export class RepositorioTarefas {
  private m = new Map<string, Tarefa>();
  criar(id: string, agora: string): Tarefa { const t: Tarefa = { id, status: 'na-fila', criadaEm: agora, atualizadaEm: agora }; this.m.set(id, t); return t; }
  obter(id: string) { return this.m.get(id); }
  atualizar(id: string, patch: Partial<Tarefa>, agora: string) { const t = this.m.get(id); if (!t) throw new Error('Tarefa inexistente'); Object.assign(t, patch, { atualizadaEm: agora }); return t; }
}

/** Executa etapas com checkpoint: se cair no meio, a retomada pula as etapas já concluídas. */
export async function executarComCheckpoint(repo: RepositorioTarefas, id: string, etapas: { nome: string; f: (cp: Record<string, unknown>) => Promise<Record<string, unknown>> }[], agora: () => string) {
  const t = repo.obter(id)!; repo.atualizar(id, { status: 'executando' }, agora()); const cp = { ...(t.checkpoint ?? {}) };
  try {
    for (const e of etapas) {
      if (cp[`feito:${e.nome}`]) continue;                                           // já concluída: pula (não paga de novo)
      repo.atualizar(id, { etapaAtual: e.nome }, agora());
      Object.assign(cp, await e.f(cp), { [`feito:${e.nome}`]: true });
      repo.atualizar(id, { checkpoint: { ...cp } }, agora());                        // persiste depois de cada etapa
    }
    return repo.atualizar(id, { status: 'concluida', resultado: cp, etapaAtual: undefined }, agora());
  } catch (e) { return repo.atualizar(id, { status: 'falhou', erro: (e as Error).message }, agora()); }
}
