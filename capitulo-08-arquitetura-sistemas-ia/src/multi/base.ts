// src/multi/base.ts
export interface Estado { [chave: string]: unknown }
export interface Agente {
  nome: string; descricao: string;                                        // descrição usada pelos supervisores para rotear
  executar(estado: Readonly<Estado>, sinal?: AbortSignal): Promise<Partial<Estado> & { _proximo?: string; _fim?: boolean }>;
}

/** Aplica um patch ao estado, com regras de combinação por chave (reducers). */
export type Reducers = Record<string, (atual: unknown, novo: unknown) => unknown>;
export const reducerLista = (a: unknown, b: unknown) => [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])];

export function aplicar(estado: Estado, patch: Partial<Estado>, reducers: Reducers = {}): Estado {
  const novo: Estado = { ...estado };
  for (const [k, v] of Object.entries(patch)) { if (k.startsWith('_')) continue; novo[k] = reducers[k] ? reducers[k](estado[k], v) : v; }
  return novo;
}

export interface EventoTrace { agente: string; inicio: number; fim: number; ok: boolean; erro?: string }
export type Trace = EventoTrace[];

/** Executa um agente medindo tempo e registrando o resultado. */
export async function rodarAgente(a: Agente, estado: Estado, trace: Trace, sinal?: AbortSignal, agora: () => number = Date.now) {
  const inicio = agora();
  try { const p = await a.executar(estado, sinal); trace.push({ agente: a.nome, inicio, fim: agora(), ok: true }); return p; }
  catch (e) { trace.push({ agente: a.nome, inicio, fim: agora(), ok: false, erro: (e as Error).message }); throw e; }
}
