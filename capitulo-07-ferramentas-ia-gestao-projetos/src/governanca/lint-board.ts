// src/governanca/lint-board.ts
export interface Ticket {
  id: string; titulo: string; tipo: 'historia' | 'bug' | 'tarefa' | 'epico';
  descricao: string; responsavel?: string; pontos?: number; status: 'backlog' | 'pronto-para-dev' | 'em-andamento' | 'em-revisao' | 'concluido';
  criteriosAceite?: string[]; criadoEm: string; atualizadoEm: string; bloqueadoPor?: string[]; pai?: string; labels?: string[];
}
export interface Achado { regra: string; ticket: string; severidade: 'info' | 'aviso' | 'erro'; mensagem: string }

const dias = (de: string, ate: string) => Math.floor((new Date(ate).getTime() - new Date(de).getTime()) / 86_400_000);

export function lintBoard(tickets: Ticket[], hoje: string): Achado[] {
  const a: Achado[] = []; const ids = new Set(tickets.map(t => t.id));
  for (const t of tickets) {
    const add = (regra: string, severidade: Achado['severidade'], mensagem: string) => a.push({ regra, ticket: t.id, severidade, mensagem });
    if (t.titulo.trim().length < 8) add('titulo-curto', 'aviso', 'Título muito curto para ser compreendido fora do contexto');
    if (t.tipo === 'historia' && !(t.criteriosAceite?.length)) add('sem-criterio', t.status === 'backlog' ? 'info' : 'erro', 'História sem critérios de aceite' + (t.status === 'backlog' ? '' : ' já em fluxo'));
    if (['em-andamento', 'em-revisao'].includes(t.status) && !t.responsavel) add('sem-responsavel', 'erro', 'Item em andamento sem responsável');
    if (t.tipo !== 'epico' && t.status !== 'backlog' && t.pontos === undefined) add('sem-estimativa', 'aviso', 'Item em fluxo sem estimativa');
    if (t.pontos !== undefined && t.pontos > 13) add('grande-demais', 'aviso', `${t.pontos} pontos: considere dividir`);
    if (t.status === 'em-andamento' && dias(t.atualizadoEm, hoje) > 5) add('parado', 'aviso', `Sem atualização há ${dias(t.atualizadoEm, hoje)} dias`);
    if (t.status === 'concluido' && t.bloqueadoPor?.length) add('concluido-bloqueado', 'erro', 'Concluído, mas ainda aponta bloqueios');
    for (const b of t.bloqueadoPor ?? []) if (!ids.has(b)) add('bloqueio-inexistente', 'erro', `Bloqueio aponta para ${b}, que não existe`);
    if (t.pai && !ids.has(t.pai)) add('pai-inexistente', 'erro', `Pai ${t.pai} não existe`);
    if (/\b(urgente|asap)\b/i.test(t.titulo)) add('titulo-urgente', 'info', 'Urgência no título: use prioridade ou label');
  }
  // Dependências circulares
  const grafo = new Map(tickets.map(t => [t.id, t.bloqueadoPor ?? []] as const)); const visitado = new Set<string>(), pilha = new Set<string>();
  const dfs = (id: string): boolean => { if (pilha.has(id)) return true; if (visitado.has(id) || !grafo.has(id)) return false; visitado.add(id); pilha.add(id); for (const p of grafo.get(id)!) if (dfs(p)) return true; pilha.delete(id); return false; };
  for (const t of tickets) if (dfs(t.id)) { a.push({ regra: 'ciclo', ticket: t.id, severidade: 'erro', mensagem: 'Dependência circular de bloqueios' }); break; }
  return a;
}
