// src/multi/supervisor.ts
import * as z from 'zod/v4';
import type { LLM } from '../llm.js';
import { Agente } from './agente.js';

const Decisao = z.object({ proximo: z.string(), tarefa: z.string().optional(), resposta: z.string().optional() });

export async function supervisionar(llm: LLM, equipe: Agente[], objetivo: string, maxRodadas = 6) {
  const quadro: string[] = [];
  const nomes = equipe.map(a => a.nome);

  for (let rodada = 1; rodada <= maxRodadas; rodada++) {
    const r = await llm.chat([
      { role: 'system', content: `Você é o supervisor. Equipe:\n${equipe.map(a => `- ${a.nome}: ${a.papel}`).join('\n')}\nEscolha o PRÓXIMO agente e a tarefa dele, ou encerre. Responda APENAS JSON: {"proximo":"<nome ou FIM>","tarefa":"...","resposta":"<resposta final se FIM>"}.` },
      { role: 'user', content: `Objetivo: ${objetivo}\nTrabalho feito até agora:\n${quadro.join('\n') || '(nada)'}` }
    ]);
    const d = Decisao.safeParse(JSON.parse(r.content.match(/\{[\s\S]*\}/)?.[0] ?? '{}'));
    if (!d.success) { quadro.push('[supervisor] decisão inválida, tente novamente'); continue; }
    if (d.data.proximo === 'FIM') return { resposta: d.data.resposta ?? quadro.at(-1) ?? '', rodadas: rodada, quadro };
    const agente = equipe.find(a => a.nome === d.data.proximo);
    if (!agente) { quadro.push(`[supervisor] agente inexistente: ${d.data.proximo}. Válidos: ${nomes.join(', ')}`); continue; }
    const saida = await agente.agir(d.data.tarefa ?? objetivo, quadro.join('\n'));
    quadro.push(`[${agente.nome}] ${saida}`);
  }
  return { resposta: 'Limite de rodadas atingido.', rodadas: maxRodadas, quadro };
}
