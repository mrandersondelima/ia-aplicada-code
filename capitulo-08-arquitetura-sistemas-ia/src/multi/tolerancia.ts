// src/multi/tolerancia.ts
import { comRetry, comTimeout } from '../kit/resiliencia.js';
import type { Agente, Estado } from './base.js';

/** Envolve um agente com timeout, retry e um substituto opcional. */
export function resiliente(principal: Agente, o: { timeoutMs?: number; tentativas?: number; substituto?: Agente } = {}): Agente {
  return { nome: principal.nome, descricao: principal.descricao, async executar(estado: Readonly<Estado>) {
    try { return await comRetry(() => comTimeout(sinal => principal.executar(estado, sinal), o.timeoutMs ?? 20_000), { tentativas: o.tentativas ?? 2 }); }
    catch (e) {
      if (!o.substituto) throw e;
      const p = await o.substituto.executar(estado);
      return { ...p, [`degradado_${principal.nome}`]: true, [`motivo_${principal.nome}`]: (e as Error).message };           // marca que houve degradação
    }
  } };
}
