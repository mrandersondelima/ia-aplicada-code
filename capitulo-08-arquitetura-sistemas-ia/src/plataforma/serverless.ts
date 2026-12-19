// src/plataforma/serverless.ts — o formato típico de um manipulador de função e as boas práticas
import type { LLM } from '../kit/llm.js';

// 1. Inicializações caras FORA do manipulador: são reaproveitadas enquanto a instância estiver "quente".
let llmGlobal: LLM | undefined;
const obterLLM = (criar: () => LLM) => (llmGlobal ??= criar());

export interface EventoFila { registros: { id: string; corpo: string }[] }
export interface ResultadoLote { falhas: { itemId: string }[] }

/** Manipulador de uma fila: processa um lote e informa QUAIS itens falharam, para que só eles sejam reentregues. */
export function criarManipulador(criar: () => LLM, tratar: (llm: LLM, texto: string) => Promise<void>, tempoRestanteMs: () => number) {
  return async (ev: EventoFila): Promise<ResultadoLote> => {
    const llm = obterLLM(criar), falhas: { itemId: string }[] = [];
    for (const reg of ev.registros) {
      if (tempoRestanteMs() < 5000) { falhas.push({ itemId: reg.id }); continue; }      // 2. não começa o que não dá tempo de terminar; devolve à fila
      try { await tratar(llm, reg.corpo); }                                          // 3. o tratamento deve ser IDEMPOTENTE (a fila pode entregar de novo)
      catch { falhas.push({ itemId: reg.id }); }
    }
    return { falhas };                                                               // 4. falha parcial: reentrega só dos itens que falharam
  };
}
