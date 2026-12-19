// src/observador.ts
import { randomUUID } from 'node:crypto';

export type Evento =
  | { tipo: 'inicio'; objetivo: string }
  | { tipo: 'llm'; passo: number; ms: number; tokens: number; ferramentas: string[] }
  | { tipo: 'tool'; passo: number; nome: string; ms: number; erro: boolean }
  | { tipo: 'guardrail'; regra: string; detalhe: string }
  | { tipo: 'aprovacao'; nome: string; decisao: 'aprovada' | 'negada' }
  | { tipo: 'fim'; motivo: string; passos: number; tokens: number; ms: number };

export class Observador {
  readonly runId = randomUUID();
  readonly eventos: Array<Evento & { ts: string }> = [];
  constructor(private saida: (linha: string) => void = l => console.error(l)) {}

  registrar(e: Evento) {
    const reg = { ts: new Date().toISOString(), runId: this.runId, ...e };
    this.eventos.push(reg as any);
    this.saida(JSON.stringify(reg));          // vai para stderr/arquivo/coletor de logs
  }
}

export const mascarar = (s: string) => s
  .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[CPF]')
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[EMAIL]')
  .replace(/(Bearer\s+)[\w.-]+/gi, '$1[TOKEN]');
