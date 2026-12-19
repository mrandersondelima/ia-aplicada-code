// src/reflexao.ts
import type { LLM } from './llm.js';

export async function escreverComReflexao(llm: LLM, tarefa: string, criterios: string[], maxRodadas = 2) {
  let rascunho = (await llm.chat([{ role: 'user', content: tarefa }])).content;

  for (let rodada = 1; rodada <= maxRodadas; rodada++) {
    const critica = (await llm.chat([
      { role: 'system', content: 'Você é um revisor rigoroso. Verifique o texto contra cada critério. Responda "APROVADO" se todos forem atendidos; senão liste problemas concretos, um por linha.' },
      { role: 'user', content: `Critérios:\n- ${criterios.join('\n- ')}\n\nTexto:\n${rascunho}` }
    ])).content.trim();
    if (critica.startsWith('APROVADO')) return { texto: rascunho, rodadas: rodada - 1 };

    rascunho = (await llm.chat([
      { role: 'user', content: `${tarefa}\n\nRascunho atual:\n${rascunho}\n\nProblemas apontados:\n${critica}\n\nReescreva corrigindo os problemas.` }
    ])).content;
  }
  return { texto: rascunho, rodadas: maxRodadas };
}
