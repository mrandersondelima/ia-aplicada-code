// src/plano-nl.ts
import * as z from 'zod/v4';
import { pedirJSON } from './estruturado.js';
import { ordemTopologica, type Atividade } from './cronograma.js';
import type { LLM } from './llm.js';

const Plano = z.object({ atividades: z.array(z.object({ id: z.string().regex(/^[A-Z0-9-]{1,8}$/), nome: z.string().min(3), duracao: z.number().positive().nullable(), depende: z.array(z.string()) })).min(2) });

export async function proporPlano(llm: LLM, descricao: string) {
  const r = await pedirJSON(llm, Plano, [
    { role: 'system', content: 'Transforme a descrição em atividades com id curto (A, B, ...), nome, duração em dias úteis e dependências. Se a descrição não disser a duração, use null (NÃO estime). JSON {"atividades":[{"id","nome","duracao","depende":[]}]}.' },
    { role: 'user', content: descricao }
  ]);
  const semDuracao = r.atividades.filter(a => a.duracao === null).map(a => a.id);
  const completas: Atividade[] = r.atividades.map(a => ({ ...a, duracao: a.duracao ?? 0 }));
  ordemTopologica(completas);                                      // lança erro se houver ciclo ou dependência inexistente
  return { atividades: completas, perguntas: semDuracao.map(id => `Qual a duração estimada de ${id}?`) };
}
