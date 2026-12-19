// src/agente.ts
import type { LLM, Msg } from './llm.js';
import { Toolbox } from './ferramentas.js';

export interface Opcoes { maxPassos?: number; maxTokens?: number; sistema?: string; }
export interface Resultado { resposta: string; passos: number; tokens: number; motivo: 'concluido' | 'limite-passos' | 'limite-tokens'; historico: Msg[]; }

export async function rodarAgente(llm: LLM, tools: Toolbox, objetivo: string, op: Opcoes = {}): Promise<Resultado> {
  const maxPassos = op.maxPassos ?? 8, maxTokens = op.maxTokens ?? 50_000;
  const msgs: Msg[] = [
    { role: 'system', content: op.sistema ?? 'Você é um agente. Use as ferramentas quando precisar. Quando tiver a resposta final, responda sem chamar ferramentas.' },
    { role: 'user', content: objetivo }
  ];
  let tokens = 0;

  for (let passo = 1; passo <= maxPassos; passo++) {
    const r = await llm.chat(msgs, tools.specs());              // raciocínio
    tokens += r.tokens ?? 0;
    msgs.push({ role: 'assistant', content: r.content, toolCalls: r.toolCalls });
    if (r.toolCalls.length === 0) return { resposta: r.content, passos: passo, tokens, motivo: 'concluido', historico: msgs };
    if (tokens > maxTokens) return { resposta: 'Orçamento de tokens esgotado.', passos: passo, tokens, motivo: 'limite-tokens', historico: msgs };

    for (const c of r.toolCalls) {                              // ação + feedback
      const out = await tools.executar(c);
      msgs.push({ role: 'tool', toolCallId: c.id, content: out.erro ? `ERRO: ${out.texto}` : out.texto });
    }
  }
  return { resposta: 'Limite de passos atingido sem resposta final.', passos: maxPassos, tokens, motivo: 'limite-passos', historico: msgs };
}
