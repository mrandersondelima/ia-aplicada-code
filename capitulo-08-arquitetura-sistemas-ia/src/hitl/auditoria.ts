// src/hitl/auditoria.ts
import { createHash } from 'node:crypto';

/** JSON com chaves ordenadas, para o hash ser estável. Ignora `undefined`. */
export const jsonCanonico = (v: unknown): string => {
  if (Array.isArray(v)) return `[${v.map(jsonCanonico).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).filter(k => o[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${jsonCanonico(o[k])}`).join(',')}}`;
  }
  return JSON.stringify(v);
};

/** Mascara CPF e e-mail em qualquer texto dentro dos dados. */
export const mascararPII = (d: Record<string, unknown>): Record<string, unknown> =>
  JSON.parse(JSON.stringify(d, (_k, v) => typeof v === 'string'
    ? v.replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[CPF]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[EMAIL]')
    : v));

export interface Evento { seq: number; em: string; tipo: string; ator: string; tarefaId?: string; dados: Record<string, unknown>; hashAnterior: string; hash: string }
const sha = (x: unknown) => createHash('sha256').update(jsonCanonico(x)).digest('hex');

export class TrilhaDeAuditoria {
  private eventos: Evento[] = [];
  constructor(private o: { agora?: () => Date; mascarar?: (d: Record<string, unknown>) => Record<string, unknown> } = {}) {}

  registrar(tipo: string, ator: string, dados: Record<string, unknown>, tarefaId?: string): Evento {
    const hashAnterior = this.eventos.at(-1)?.hash ?? 'GENESIS';
    const base = { seq: this.eventos.length + 1, em: (this.o.agora?.() ?? new Date()).toISOString(), tipo, ator, tarefaId, dados: (this.o.mascarar ?? mascararPII)(dados), hashAnterior };
    const e: Evento = { ...base, hash: sha(base) };
    this.eventos.push(e); return e;
  }
  /** Recalcula a cadeia. Detecta alteração ou remoção no meio; para detectar corte no FIM, ancore o último hash fora do sistema. */
  verificar(): { integra: boolean; primeiroInvalido?: number } {
    let anterior = 'GENESIS';
    for (const e of this.eventos) {
      const { hash, ...base } = e;
      if (e.hashAnterior !== anterior || sha(base) !== hash) return { integra: false, primeiroInvalido: e.seq };
      anterior = hash;
    }
    return { integra: true };
  }
  consultar(f: { tarefaId?: string; tipo?: string; ator?: string } = {}) {
    return this.eventos.filter(e => (!f.tarefaId || e.tarefaId === f.tarefaId) && (!f.tipo || e.tipo === f.tipo) && (!f.ator || e.ator === f.ator));
  }
  get ultimoHash() { return this.eventos.at(-1)?.hash ?? 'GENESIS'; }
  get todos(): readonly Evento[] { return this.eventos; }
}
