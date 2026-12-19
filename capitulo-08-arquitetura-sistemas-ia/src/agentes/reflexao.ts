// src/agentes/reflexao.ts
import * as z from 'zod/v4';
import type { LLM } from '../kit/llm.js';

export interface Verificacao { ok: boolean; problemas: string[] }                        // critério EXTERNO, por código
export type Verificador = (rascunho: string) => Verificacao;

const Critica = z.object({ aprovado: z.boolean(), problemas: z.array(z.string()).max(5) });

export async function comReflexao(o: { llm: LLM; tarefa: string; verificador?: Verificador; maxRodadas?: number; criterios: string[] }) {
  const max = o.maxRodadas ?? 2; let custo = 0, chamadas = 0;
  const chamar = async (sistema: string, usuario: string) => { const r = await o.llm.chat([{ role: 'system', content: sistema }, { role: 'user', content: usuario }]); custo += r.custoUSD; chamadas++; return r.conteudo; };

  let rascunho = await chamar('Você redige respostas de atendimento da Loja Mais. Seja claro e empático.', o.tarefa);
  const historico: { rodada: number; problemas: string[] }[] = [];
  for (let rodada = 1; rodada <= max; rodada++) {
    const externos = o.verificador?.(rascunho) ?? { ok: true, problemas: [] };
    let criticaModelo = { aprovado: true, problemas: [] as string[] };
    if (externos.ok) {                                                           // só gasta a crítica do modelo se a verificação por código passou
      try { criticaModelo = Critica.parse(JSON.parse(await chamar(`Você é revisor. Avalie o rascunho segundo os critérios: ${o.criterios.join('; ')}. Responda JSON {"aprovado":bool,"problemas":[...]}. Seja específico e não reescreva.`, `Tarefa: ${o.tarefa}\n\nRascunho:\n${rascunho}`))); } catch { /* crítica inválida: segue sem ela */ }
    }
    const problemas = [...externos.problemas, ...(criticaModelo.aprovado ? [] : criticaModelo.problemas)];
    historico.push({ rodada, problemas });
    if (problemas.length === 0) return { resposta: rascunho, rodadas: rodada, aprovado: true, custoUSD: custo, chamadasLLM: chamadas, historico };
    rascunho = await chamar('Revise o rascunho corrigindo APENAS os problemas listados. Mantenha o que está certo. Responda só com o texto revisado.', `Tarefa: ${o.tarefa}\n\nRascunho:\n${rascunho}\n\nProblemas:\n- ${problemas.join('\n- ')}`);
  }
  const final = o.verificador?.(rascunho) ?? { ok: true, problemas: [] };       // revalida o resultado final
  return { resposta: rascunho, rodadas: max, aprovado: final.ok, custoUSD: custo, chamadasLLM: chamadas, historico };
}
