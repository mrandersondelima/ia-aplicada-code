// src/multi/sequencial.ts
import { aplicar, rodarAgente, type Agente, type Estado, type Reducers, type Trace } from './base.js';

export async function sequencial(agentes: Agente[], inicial: Estado, o: { reducers?: Reducers; sinal?: AbortSignal; paraNoErro?: boolean } = {}) {
  let estado = { ...inicial }; const trace: Trace = []; const erros: { agente: string; erro: string }[] = [];
  for (const a of agentes) {
    if (o.sinal?.aborted) { erros.push({ agente: a.nome, erro: 'cancelado' }); break; }
    try { estado = aplicar(estado, await rodarAgente(a, estado, trace, o.sinal), o.reducers); }
    catch (e) { erros.push({ agente: a.nome, erro: (e as Error).message }); if (o.paraNoErro !== false) break; }
  }
  return { estado, trace, erros, completo: erros.length === 0 };
}
