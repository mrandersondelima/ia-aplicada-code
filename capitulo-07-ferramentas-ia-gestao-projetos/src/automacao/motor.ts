// src/automacao/motor.ts
import type { RegraT } from './regra.js';

export interface EventoTicket { gatilho: RegraT['gatilho']; ticket: { id: string; tipo: string; prioridade: string; status: string; rotulos: string[]; responsavel?: string; pontos?: number } }

function cond(c: RegraT['condicoes'][number], t: EventoTicket['ticket']): boolean {
  const v = t[c.campo as keyof typeof t];
  switch (c.operador) {
    case 'igual': return Array.isArray(v) ? v.includes(String(c.valor)) : String(v ?? '').toLowerCase() === String(c.valor).toLowerCase();
    case 'diferente': return !cond({ ...c, operador: 'igual' }, t);
    case 'contem': return Array.isArray(v) ? v.some(x => x.toLowerCase().includes(String(c.valor).toLowerCase())) : String(v ?? '').toLowerCase().includes(String(c.valor).toLowerCase());
    case 'maior': return Number(v) > Number(c.valor);
    case 'menor': return Number(v) < Number(c.valor);
  }
}

export function planejar(regras: RegraT[], e: EventoTicket) {
  return regras.filter(r => r.gatilho === e.gatilho && r.condicoes.every(c => cond(c, e.ticket))).map(r => ({ regra: r.nome, ticket: e.ticket.id, acoes: r.acoes }));
}

/** Descreve a regra em linguagem clara, para o humano aprovar. Gerado por código, não pelo modelo. */
export function descrever(r: RegraT): string {
  const cs = r.condicoes.length ? r.condicoes.map(c => `${c.campo} ${c.operador} "${c.valor}"`).join(' E ') : 'sempre';
  const as = r.acoes.map(a => a.tipo === 'avisar' ? `avisar ${a.canal}: "${a.mensagem}"` : a.tipo === 'atribuir' ? `atribuir a ${a.pessoa}` : a.tipo === 'adicionar-rotulo' ? `adicionar rótulo "${a.rotulo}"` : `comentar "${a.texto}"`).join('; ');
  return `Regra "${r.nome}": quando ${r.gatilho}, se ${cs}, então ${as}.`;
}
