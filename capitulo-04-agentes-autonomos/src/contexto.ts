// src/contexto.ts
import type { Msg, LLM } from './llm.js';

/** Corta resultados longos de ferramenta, mantendo início e fim. */
export function truncarResultados(msgs: Msg[], max = 1500): Msg[] {
  return msgs.map(m => m.role === 'tool' && m.content.length > max
    ? { ...m, content: m.content.slice(0, max * 0.7) + `\n[... ${m.content.length - max} caracteres omitidos ...]\n` + m.content.slice(-max * 0.3) }
    : m);
}

/** Mantém as mensagens mais recentes sem separar assistant(toolCalls) de seus tool results. */
export function janelaSegura(msgs: Msg[], maxMsgs: number): Msg[] {
  const sistema = msgs.filter(m => m.role === 'system');
  let resto = msgs.filter(m => m.role !== 'system');
  if (resto.length <= maxMsgs) return msgs;
  let corte = resto.length - maxMsgs;
  while (corte < resto.length && resto[corte].role === 'tool') corte++;   // não comece por um tool órfão
  resto = resto.slice(corte);
  return [...sistema, ...resto];
}
