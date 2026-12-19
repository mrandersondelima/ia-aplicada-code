// src/monitor-projeto.ts
import { sinalVelocidade, sinalEscopo, sinalEnvelhecimento, type Sinal } from './sinais.js';
import { riscosVencidos, type RiscoT } from './riscos.js';

export interface EstadoProjeto { velocidades: number[]; velocidadeAtual: number; pontosBase: number; pontosAtuais: number; emAndamento: { id: string; titulo: string; diasEmAndamento: number; bloqueado: boolean }[]; p85Ciclo: number; riscos: RiscoT[]; limiteWip: number }

export function rodarMonitor(e: EstadoProjeto, hoje = new Date().toISOString().slice(0, 10)): Sinal[] {
  const s: Sinal[] = [];
  const v = sinalVelocidade(e.velocidades, e.velocidadeAtual); if (v) s.push({ ...v, riscoRelacionado: 'prazo' });
  const c = sinalEscopo(e.pontosBase, e.pontosAtuais); if (c) s.push({ ...c, riscoRelacionado: 'escopo' });
  s.push(...sinalEnvelhecimento(e.emAndamento, e.p85Ciclo));
  if (e.emAndamento.length > e.limiteWip) s.push({ id: 'wip-alto', gravidade: 'atencao', titulo: 'Trabalho em andamento acima do limite', evidencia: { wip: e.emAndamento.length, limite: e.limiteWip } });
  for (const r of riscosVencidos(e.riscos, hoje)) s.push({ id: `revisao-${r.id}`, gravidade: 'info', titulo: `Revisão do risco ${r.id} vencida`, evidencia: { proximaRevisao: r.proximaRevisao, dono: r.dono }, riscoRelacionado: r.id });
  return s.sort((a, b) => ordem[b.gravidade] - ordem[a.gravidade]);
}
const ordem = { info: 0, atencao: 1, alerta: 2 } as const;
