// src/agentes/reativo.ts
import * as z from 'zod/v4';
import type { LLM } from '../kit/llm.js';
import { comRetry, comTimeout } from '../kit/resiliencia.js';

/** Padrão reativo genérico: entrada validada -> prompt -> modelo -> saída validada. */
export function criarReativo<E, S>(cfg: { llm: LLM; sistema: string; esquemaEntrada: z.ZodType<E>; esquemaSaida: z.ZodType<S>; montar: (e: E) => string; timeoutMs?: number }) {
  return async function executar(entradaBruta: unknown): Promise<{ saida: S; custoUSD: number; latenciaMs: number }> {
    const entrada = cfg.esquemaEntrada.parse(entradaBruta);                                   // fronteira: não confie na entrada
    const r = await comRetry(() => comTimeout(sinal => cfg.llm.chat([{ role: 'system', content: cfg.sistema }, { role: 'user', content: cfg.montar(entrada) }], { sinal, temperatura: 0 }), cfg.timeoutMs ?? 15_000), { tentativas: 2 });
    let json: unknown; try { json = JSON.parse(r.conteudo); } catch { throw new Error('Saída do modelo não é JSON válido'); }
    return { saida: cfg.esquemaSaida.parse(json), custoUSD: r.custoUSD, latenciaMs: r.latenciaMs };   // fronteira: não confie na saída
  };
}
