// src/multi/hierarquico.ts
import type { LLM } from '../kit/llm.js';
import { supervisor } from './supervisor.js';
import type { Agente, Estado } from './base.js';

/** Uma equipe inteira vira UM “agente” para o nível de cima. */
export function equipe(nome: string, descricao: string, llm: LLM, trabalhadores: Agente[], maxRodadas = 4): Agente {
  return { nome, descricao, async executar(estado: Readonly<Estado>) {
    const r = await supervisor({ llm, trabalhadores, objetivo: String(estado.objetivo ?? ''), inicial: { ...estado }, maxRodadas });
    return { ...r.estado, [`parada_${nome}`]: r.motivoParada, [`custo_${nome}`]: r.custoUSD };
  } };
}
// Uso: supervisor({ llm, trabalhadores: [equipe('atendimento', ..., llmA, [...]), equipe('logistica', ..., llmL, [...])], objetivo })
