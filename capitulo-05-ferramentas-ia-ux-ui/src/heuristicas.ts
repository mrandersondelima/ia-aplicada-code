// src/heuristicas.ts
import * as z from 'zod/v4';
import type { LLM } from './llm.js';
const Problema = z.object({
  heuristica: z.string(), elemento: z.string(), problema: z.string(),
  gravidade: z.number().int().min(0).max(4), sugestao: z.string()
});
export const Laudo = z.object({ problemas: z.array(Problema) });

export async function avaliarTela(llm: LLM, html: string) {
  const r = await llm.chat([
    { role: 'system', content: 'Você é especialista em usabilidade. Avalie o HTML pelas 10 heurísticas de Nielsen. Responda APENAS JSON {"problemas":[{heuristica,elemento,problema,gravidade(0-4),sugestao}]}. Cite o elemento exato (seletor ou trecho). Não invente elementos que não estão no HTML.' },
    { role: 'user', content: html }
  ]);
  const laudo = Laudo.parse(JSON.parse(r.content.match(/\{[\s\S]*\}/)?.[0] ?? '{}'));
  return laudo.problemas.sort((a, b) => b.gravidade - a.gravidade);
}
