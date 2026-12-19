// src/aprovacao.ts
import type { ComandoT } from './comandos.js';
import type { PlanoMudanca } from './plano.js';
import type { Papel } from './politica.js';

export interface Pendencia { plano: PlanoMudanca; aprovadores: Papel[]; expiraEm: number }
export interface Auditoria { registrar(e: Record<string, unknown>): Promise<void> }

export class Aprovacoes {
  private pend = new Map<string, Pendencia>();
  constructor(private audit: Auditoria, private executar: (c: ComandoT) => Promise<string>, private replanejar: (c: ComandoT, quem: string) => Promise<PlanoMudanca>) {}

  async abrir(plano: PlanoMudanca, aprovadores: Papel[], expiraEmMin: number) {
    this.pend.set(plano.id, { plano, aprovadores, expiraEm: Date.now() + expiraEmMin * 60_000 });
    await this.audit.registrar({ evento: 'pedido', plano: plano.id, por: plano.solicitante, comando: plano.comando, hash: plano.hash });
  }

  async aprovar(id: string, quem: string, papel: Papel) {
    const p = this.pend.get(id);
    if (!p) throw new Error('Pedido inexistente ou já tratado');
    if (Date.now() > p.expiraEm) { this.pend.delete(id); await this.audit.registrar({ evento: 'expirado', plano: id }); throw new Error('Pedido expirado'); }
    if (quem === p.plano.solicitante) throw new Error('Quem solicita não pode aprovar');
    if (!p.aprovadores.includes(papel)) throw new Error('Papel sem autoridade para aprovar');
    const novo = await this.replanejar(p.plano.comando, p.plano.solicitante);
    if (novo.hash !== p.plano.hash) { this.pend.delete(id); await this.audit.registrar({ evento: 'plano-mudou', plano: id }); throw new Error('O estado mudou desde o pedido; refaça o pedido'); }
    this.pend.delete(id);                                             // uso único: evita execução em duplicidade
    await this.audit.registrar({ evento: 'aprovado', plano: id, por: quem, hash: p.plano.hash });
    try {
      const saida = await this.executar(p.plano.comando);
      await this.audit.registrar({ evento: 'executado', plano: id, resultado: 'ok' });
      return saida;
    } catch (e) { await this.audit.registrar({ evento: 'falhou', plano: id, erro: (e as Error).message }); throw e; }
  }

  async negar(id: string, quem: string) { if (this.pend.delete(id)) await this.audit.registrar({ evento: 'negado', plano: id, por: quem }); }
}
