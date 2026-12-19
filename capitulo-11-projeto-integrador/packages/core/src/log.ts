// packages/core/src/log.ts
export type Nivel = 'debug' | 'info' | 'warn' | 'error';
const ORDEM: Record<Nivel, number> = { debug: 0, info: 1, warn: 2, error: 3 };

export interface Logger { log(nivel: Nivel, msg: string, campos?: Record<string, unknown>): void }

export function criarLogger(minimo: Nivel = 'info', saida: (linha: string) => void = l => console.log(l)): Logger {
  return {
    log(nivel, msg, campos = {}) {
      if (ORDEM[nivel] < ORDEM[minimo]) return;
      saida(JSON.stringify({ t: new Date().toISOString(), nivel, msg, ...campos }));
    }
  };
}
