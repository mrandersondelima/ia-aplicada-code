// src/guardrails.ts
import type { ToolCall, Msg } from './llm.js';

export interface Politica {
  ferramentasPermitidas: Set<string>;
  precisaAprovacao: Set<string>;                       // escritas sensíveis
  validarArgs?: (c: ToolCall) => string | null;        // devolve motivo de bloqueio ou null
  maxChamadasPorFerramenta?: number;
  maxIdenticas?: number;                               // contra loops
}

export type Veredito = { ok: true } | { ok: false; motivo: string } | { ok: 'aprovar' };

export class Guarda {
  private contagem = new Map<string, number>();
  private vistas = new Map<string, number>();
  constructor(private p: Politica) {}

  avaliar(c: ToolCall): Veredito {
    if (!this.p.ferramentasPermitidas.has(c.name)) return { ok: false, motivo: `Ferramenta não permitida: ${c.name}` };
    const bloqueio = this.p.validarArgs?.(c);
    if (bloqueio) return { ok: false, motivo: bloqueio };

    const n = (this.contagem.get(c.name) ?? 0) + 1; this.contagem.set(c.name, n);
    if (this.p.maxChamadasPorFerramenta && n > this.p.maxChamadasPorFerramenta)
      return { ok: false, motivo: `Limite de ${this.p.maxChamadasPorFerramenta} chamadas de ${c.name} atingido` };

    const chave = c.name + JSON.stringify(c.args);
    const k = (this.vistas.get(chave) ?? 0) + 1; this.vistas.set(chave, k);
    if (this.p.maxIdenticas && k > this.p.maxIdenticas)
      return { ok: false, motivo: 'Chamada idêntica repetida: possível laço. Tente outra abordagem ou encerre.' };

    return this.p.precisaAprovacao.has(c.name) ? { ok: 'aprovar' } : { ok: true };
  }
}

/** Guardrail de saída simples: não deixar vazar padrões sensíveis. */
export function checarSaida(texto: string): string | null {
  if (/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(texto)) return 'A resposta contém um CPF.';
  if (/Bearer\s+[\w.-]{20,}/i.test(texto)) return 'A resposta contém um token.';
  return null;
}

export type Aprovador = (c: ToolCall, resumo: string) => Promise<boolean>;

// No terminal (para estudo):
import readline from 'node:readline/promises';
export const aprovadorTerminal: Aprovador = async (c, resumo) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const r = (await rl.question(`Aprovar? ${resumo}\n${JSON.stringify(c.args)} [s/N] `)).trim().toLowerCase();
  rl.close(); return r === 's';
};

// Em testes:
export const sempreNega: Aprovador = async () => false;

export class DisjuntorDeCircuito {
  private falhas = 0; private abertoAte = 0;
  constructor(private limite = 5, private pausaMs = 60_000) {}
  async executar<T>(fn: () => Promise<T>): Promise<T> {
    if (Date.now() < this.abertoAte) throw new Error('Serviço temporariamente indisponível (circuito aberto).');
    try { const r = await fn(); this.falhas = 0; return r; }
    catch (e) { if (++this.falhas >= this.limite) { this.abertoAte = Date.now() + this.pausaMs; this.falhas = 0; } throw e; }
  }
}
