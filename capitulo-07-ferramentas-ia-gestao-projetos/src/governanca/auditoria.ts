// src/governanca/auditoria.ts
import { createHash } from 'node:crypto';

export interface Evento {
  em: string; ator: { tipo: 'pessoa' | 'sistema' | 'agente-ia'; id: string; acionadoPor?: string };
  acao: string; alvo: string; motivo?: string;
  entradas?: Record<string, string | number>;      // IDs, versão do prompt, modelo; NUNCA dados pessoais completos
  resultado: 'ok' | 'negado' | 'erro' | 'proposto';
  aprovadoPor?: string;
}
export interface Registro extends Evento { seq: number; hashAnterior: string; hash: string }

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
// Serialização determinística (ordena chaves) para que o hash seja reprodutível
const canonico = (v: unknown): string => v && typeof v === 'object' && !Array.isArray(v) ? '{' + Object.keys(v as object).sort().map(k => JSON.stringify(k) + ':' + canonico((v as Record<string, unknown>)[k])).join(',') + '}' : Array.isArray(v) ? '[' + v.map(canonico).join(',') + ']' : JSON.stringify(v);

export class Trilha {
  private registros: Registro[] = [];
  registrar(e: Evento): Registro {
    const anterior = this.registros.at(-1); const hashAnterior = anterior?.hash ?? '0'.repeat(64);
    const seq = this.registros.length + 1;
    const corpo = { ...e, seq, hashAnterior };
    const r: Registro = { ...corpo, hash: sha(canonico(corpo)) };
    this.registros.push(Object.freeze(r) as Registro); return r;
  }
  verificar(): { integra: boolean; primeiroInvalido?: number } {
    let anterior = '0'.repeat(64);
    for (const r of this.registros) {
      const { hash, ...corpo } = r;
      if (r.hashAnterior !== anterior || sha(canonico(corpo)) !== hash) return { integra: false, primeiroInvalido: r.seq };
      anterior = hash;
    }
    return { integra: true };
  }
  consultar(f: { alvo?: string; ator?: string; de?: string; ate?: string }) {
    return this.registros.filter(r => (!f.alvo || r.alvo === f.alvo) && (!f.ator || r.ator.id === f.ator) && (!f.de || r.em >= f.de) && (!f.ate || r.em <= f.ate));
  }
  exportar() { return JSON.parse(JSON.stringify(this.registros)) as Registro[]; }
}
