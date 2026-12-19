// src/hitl/aprovacao.ts
import { createHash } from 'node:crypto';
import type { Acao } from './politica.js';
import { jsonCanonico, type TrilhaDeAuditoria } from './auditoria.js';

export type EstadoProposta = 'pendente' | 'aprovada' | 'rejeitada' | 'expirada' | 'executada' | 'falhou';
export interface Proposta {
  id: string; acao: Acao; hash: string; solicitante: string; motivo: string; evidencias: string[]; exigidas: 1 | 2;
  aprovacoes: { por: string; em: number }[]; estado: EstadoProposta; criadaEm: number; expiraEm: number; motivoRejeicao?: string; resultado?: unknown; erro?: string;
}

export const hashAcao = (a: Acao) => createHash('sha256').update(jsonCanonico(a)).digest('hex');

export class PortaDeAprovacao {
  private m = new Map<string, Proposta>(); private seq = 0;
  constructor(private o: { podeAprovar: (aprovador: string, acao: Acao) => boolean; ttlMs?: number; agora?: () => number; auditoria?: TrilhaDeAuditoria }) {}
  private agora() { return (this.o.agora ?? Date.now)(); }
  private log(tipo: string, ator: string, p: Proposta, extra: Record<string, unknown> = {}) { this.o.auditoria?.registrar(tipo, ator, { propostaId: p.id, hash: p.hash, acao: p.acao.tipo, ...extra }, p.id); }

  propor(acao: Acao, o: { solicitante: string; motivo: string; evidencias?: string[]; exigidas: 1 | 2 }): Proposta {
    const congelada = structuredClone(acao);                                   // quem chamou não consegue mudar depois
    const t = this.agora();
    const p: Proposta = { id: `PR-${++this.seq}`, acao: congelada, hash: hashAcao(congelada), solicitante: o.solicitante, motivo: o.motivo, evidencias: o.evidencias ?? [], exigidas: o.exigidas, aprovacoes: [], estado: 'pendente', criadaEm: t, expiraEm: t + (this.o.ttlMs ?? 24 * 3_600_000) };
    this.m.set(p.id, p); this.log('proposta.criada', o.solicitante, p, { exigidas: p.exigidas, motivo: p.motivo }); return p;
  }
  obter(id: string): Proposta { const p = this.m.get(id); if (!p) throw new Error(`Proposta inexistente: ${id}`); this.expirar(p); return p; }
  pendentes() { return [...this.m.values()].filter(p => { this.expirar(p); return p.estado === 'pendente'; }); }
  private expirar(p: Proposta) { if ((p.estado === 'pendente' || p.estado === 'aprovada') && this.agora() > p.expiraEm) { p.estado = 'expirada'; this.log('proposta.expirada', 'sistema', p); } }

  /** `hashVisto` é o hash da ação que a tela mostrou ao aprovador: prova de que ele decidiu sobre o conteúdo atual. */
  decidir(id: string, aprovador: string, decisao: 'aprovar' | 'rejeitar', o: { hashVisto: string; motivo?: string }): Proposta {
    const p = this.obter(id);
    if (p.estado !== 'pendente') throw new Error(`Proposta ${id} não está pendente (${p.estado})`);
    if (aprovador === p.solicitante) throw new Error('Quem solicitou não pode decidir (separação de funções)');
    if (!this.o.podeAprovar(aprovador, p.acao)) throw new Error('Sem alçada para decidir esta ação');
    if (o.hashVisto !== p.hash) throw new Error('O conteúdo mudou desde que você o viu: reabra a proposta');
    if (decisao === 'rejeitar') { p.estado = 'rejeitada'; p.motivoRejeicao = o.motivo; this.log('proposta.rejeitada', aprovador, p, { motivo: o.motivo }); return p; }
    if (p.aprovacoes.some(a => a.por === aprovador)) throw new Error('Este aprovador já decidiu; a segunda aprovação precisa ser de outra pessoa');
    p.aprovacoes.push({ por: aprovador, em: this.agora() }); this.log('proposta.aprovada', aprovador, p, { total: p.aprovacoes.length, exigidas: p.exigidas });
    if (p.aprovacoes.length >= p.exigidas) p.estado = 'aprovada';
    return p;
  }

  async executar(id: string, executor: (a: Acao) => Promise<unknown>): Promise<Proposta> {
    const p = this.obter(id);
    if (p.estado !== 'aprovada') throw new Error(`Proposta ${id} não está aprovada (${p.estado})`);
    if (hashAcao(p.acao) !== p.hash) throw new Error('Ação alterada após a aprovação: execução bloqueada');
    p.estado = 'executada';                                                       // marca ANTES de executar: impede execução dupla
    try { p.resultado = await executor(structuredClone(p.acao)); this.log('proposta.executada', 'sistema', p); }
    catch (e) { p.estado = 'falhou'; p.erro = (e as Error).message; this.log('proposta.falhou', 'sistema', p, { erro: p.erro }); throw e; }
    return p;
  }
}
