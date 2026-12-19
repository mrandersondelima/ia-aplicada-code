// src/otimizacao/prompt-cache.ts
import { contarTokens } from '../kit/llm.js';

const h = (s: string) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(16); };

/** Ordena do mais estável ao mais volátil. Cada bloco é uma unidade de cache. */
export function montarPrompt(o: { sistema: string; ferramentas: string; politicas: string; exemplos: string; historico: string; pergunta: string }): string[] {
  return [o.sistema, o.ferramentas, o.politicas, o.exemplos, o.historico, o.pergunta];
}

export class SimuladorPromptCache {
  private vistos = new Map<string, number>();                                  // hash do prefixo -> expira em
  constructor(private o: { ttlMs?: number; minimoTokens?: number; agora?: () => number } = {}) {}
  processar(blocos: string[]) {
    const t = (this.o.agora ?? Date.now)(), ttl = this.o.ttlMs ?? 300_000, min = this.o.minimoTokens ?? 1024;
    let acumulado = '', tokens = 0, cacheados = 0; const prefixos: { hash: string; tokens: number }[] = [];
    for (const b of blocos) { acumulado += '\u0000' + b; tokens += contarTokens(b); prefixos.push({ hash: h(acumulado), tokens }); }
    for (const p of prefixos) { const exp = this.vistos.get(p.hash); if (exp !== undefined && exp > t && p.tokens >= min) cacheados = p.tokens; }
    for (const p of prefixos) this.vistos.set(p.hash, t + ttl);                    // registra (ou renova) todos os prefixos
    return { tokensTotal: tokens, tokensCacheados: cacheados, tokensNovos: tokens - cacheados };
  }
}

export const custoEntrada = (novos: number, cacheados: number, precoPorMilhao: number, fatorLeitura = 0.1) =>
  (novos * precoPorMilhao + cacheados * precoPorMilhao * fatorLeitura) / 1_000_000;
