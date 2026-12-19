// src/governanca/trilha.ts
import { createHash } from 'node:crypto';

export interface EventoAuditoria {
  quando: string; sistema: string; versaoModelo: string; decisao: string;
  entradaRef: string; razoes?: string[]; revisorHumano?: string;
}
export interface EntradaTrilha { evento: EventoAuditoria; hashAnterior: string; hash: string }

const hashDe = (anterior: string, e: EventoAuditoria) => createHash('sha256').update(anterior + JSON.stringify(e)).digest('hex');

export class TrilhaDeAuditoria {
  private entradas: EntradaTrilha[];
  constructor(entradas: EntradaTrilha[] = []) { this.entradas = entradas; }

  adicionar(e: EventoAuditoria): string {
    const anterior = this.entradas.length ? this.entradas[this.entradas.length - 1].hash : 'genesis';
    const hash = hashDe(anterior, e);
    this.entradas.push({ evento: e, hashAnterior: anterior, hash });
    return hash;
  }

  /** Recalcula a cadeia; indica a primeira entrada que não confere. */
  verificar(): { integra: boolean; primeiraFalha?: number } {
    let anterior = 'genesis';
    for (let i = 0; i < this.entradas.length; i++) {
      const x = this.entradas[i];
      if (x.hashAnterior !== anterior || x.hash !== hashDe(anterior, x.evento)) return { integra: false, primeiraFalha: i };
      anterior = x.hash;
    }
    return { integra: true };
  }

  exportar(): EntradaTrilha[] { return structuredClone(this.entradas); }
}
