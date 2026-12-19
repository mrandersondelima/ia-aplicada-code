// src/moscow.ts
import * as z from 'zod/v4';
import { pedirJSON } from './estruturado.js';
import type { LLM } from './llm.js';

const Classe = z.object({ classificacao: z.array(z.object({ id: z.string(), grupo: z.enum(['must', 'should', 'could', 'wont']), justificativa: z.string().min(10) })) });

export async function proporMoSCoW(llm: LLM, objetivo: string, itens: { id: string; titulo: string; esforco: number }[], capacidade: number) {
  const r = await pedirJSON(llm, Classe, [
    { role: 'system', content: `Classifique cada item em must/should/could/wont para o objetivo dado. Must = a entrega não faz sentido sem o item. Use SOMENTE os dados fornecidos e justifique citando o objetivo. Não invente fatos. JSON {"classificacao":[{"id","grupo","justificativa"}]}.` },
    { role: 'user', content: `Objetivo: ${objetivo}\nItens:\n${itens.map(i => `${i.id}: ${i.titulo} (esforço ${i.esforco})`).join('\n')}` }
  ]);
  const conhecidos = new Set(itens.map(i => i.id));
  const validas = r.classificacao.filter(c => conhecidos.has(c.id));                          // descarta ids inventados
  const faltando = itens.filter(i => !validas.some(c => c.id === i.id)).map(i => i.id);
  const esforcoMust = itens.filter(i => validas.find(c => c.id === i.id)?.grupo === 'must').reduce((s, i) => s + i.esforco, 0);
  const avisos: string[] = [];
  if (faltando.length) avisos.push(`Itens sem classificação: ${faltando.join(', ')}`);
  if (esforcoMust > 0.6 * capacidade) avisos.push(`Must soma ${esforcoMust} pontos, acima de 60% da capacidade (${capacidade}). Reveja o escopo ou a capacidade.`);
  return { classificacao: validas, avisos };
}
