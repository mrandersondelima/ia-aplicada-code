// src/plataforma/llm-observado.ts
import type { LLM } from '../kit/llm.js';
import type { Metricas, Rastreador } from './observabilidade.js';

export interface ContextoObs { traceId: string; paiId?: string; equipe: string; intencao: string; versaoPrompt: string; nivel: string }

export function comObservabilidade(llm: LLM, m: Metricas, r: Rastreador, ctx: () => ContextoObs, log?: (campos: Record<string, unknown>) => void): LLM {
  return { nome: `obs(${llm.nome})`, async chat(msgs, op) {
    const c = ctx(); const rot = { equipe: c.equipe, intencao: c.intencao, nivel: c.nivel };
    return r.span('llm.chat', { traceId: c.traceId, paiId: c.paiId }, async span => {
      try {
        const resp = await llm.chat(msgs, op);
        m.contar('llm_chamadas_total', { ...rot, status: 'ok' });
        m.contar('llm_tokens_entrada_total', rot, resp.tokensEntrada); m.contar('llm_tokens_saida_total', rot, resp.tokensSaida);
        m.observar('llm_custo_usd', resp.custoUSD, rot); m.observar('llm_latencia_ms', resp.latenciaMs, rot);
        span.atributos = { ...span.atributos, modelo: resp.modelo, tokensEntrada: resp.tokensEntrada, tokensSaida: resp.tokensSaida, custoUSD: resp.custoUSD, versaoPrompt: c.versaoPrompt };
        log?.({ evento: 'llm.chamada', traceId: c.traceId, modelo: resp.modelo, versaoPrompt: c.versaoPrompt, tokensEntrada: resp.tokensEntrada, tokensSaida: resp.tokensSaida, custoUSD: resp.custoUSD, latenciaMs: resp.latenciaMs, tamanhoResposta: resp.conteudo.length });
        return resp;
      } catch (e) {
        m.contar('llm_chamadas_total', { ...rot, status: 'erro' });
        log?.({ evento: 'llm.erro', traceId: c.traceId, tipo: e instanceof Error ? e.name : 'desconhecido' });
        throw e;
      }
    }, { equipe: c.equipe, intencao: c.intencao });
  } };
}
