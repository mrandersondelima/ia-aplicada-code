// src/sintese.ts
import * as z from 'zod/v4';
import type { LLM } from './llm.js';   // interface do Capítulo 4: chat(msgs) -> { content }

const Tema = z.object({
  titulo: z.string(),
  descricao: z.string(),
  citacoes: z.array(z.object({ entrevista: z.string(), trecho: z.string() })).min(1)
});
const Saida = z.object({ temas: z.array(Tema).min(1).max(8) });

export async function sintetizar(llm: LLM, entrevistas: Record<string, string>) {
  const corpus = Object.entries(entrevistas).map(([id, t]) => `### ${id}\n${t}`).join('\n\n');
  const r = await llm.chat([
    { role: 'system', content: 'Você é pesquisador de UX. Agrupe as entrevistas em até 8 temas. Responda APENAS JSON {"temas":[{"titulo","descricao","citacoes":[{"entrevista","trecho"}]}]}. O "trecho" deve ser cópia EXATA de um trecho curto do texto.' },
    { role: 'user', content: corpus }
  ]);
  const bruto = JSON.parse(r.content.match(/\{[\s\S]*\}/)?.[0] ?? '{}');
  const saida = Saida.parse(bruto);

  // verificação anti-alucinação: toda citação precisa existir na entrevista indicada
  const invalidas: string[] = [];
  for (const t of saida.temas)
    for (const c of t.citacoes)
      if (!entrevistas[c.entrevista]?.includes(c.trecho)) invalidas.push(`${t.titulo}: "${c.trecho}"`);
  return { ...saida, citacoesInvalidas: invalidas };
}
