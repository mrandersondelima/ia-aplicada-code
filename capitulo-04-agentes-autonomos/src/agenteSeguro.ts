// src/agenteSeguro.ts
import type { LLM, Msg } from './llm.js';
import { Toolbox } from './ferramentas.js';
import { Guarda, checarSaida, type Aprovador } from './guardrails.js';
import { Observador, mascarar } from './observador.js';

export async function agenteSeguro(llm: LLM, tools: Toolbox, guarda: Guarda, aprovar: Aprovador, obs: Observador,
  objetivo: string, op = { maxPassos: 8, maxTokens: 50_000, maxMs: 120_000 }) {
  const t0 = Date.now(); let tokens = 0;
  const msgs: Msg[] = [
    { role: 'system', content: 'Você é um agente. Use ferramentas quando precisar. Responda de forma final sem ferramentas quando terminar.' },
    { role: 'user', content: objetivo }
  ];
  obs.registrar({ tipo: 'inicio', objetivo: mascarar(objetivo) });
  const fim = (motivo: string, passos: number, resposta: string) => {
    obs.registrar({ tipo: 'fim', motivo, passos, tokens, ms: Date.now() - t0 });
    return { motivo, passos, tokens, resposta };
  };

  for (let passo = 1; passo <= op.maxPassos; passo++) {
    if (Date.now() - t0 > op.maxMs) return fim('limite-tempo', passo - 1, 'Tempo esgotado.');
    const ini = Date.now();
    const r = await llm.chat(msgs, tools.specs());
    tokens += r.tokens ?? 0;
    obs.registrar({ tipo: 'llm', passo, ms: Date.now() - ini, tokens: r.tokens ?? 0, ferramentas: r.toolCalls.map(c => c.name) });
    msgs.push({ role: 'assistant', content: r.content, toolCalls: r.toolCalls });

    if (r.toolCalls.length === 0) {
      const problema = checarSaida(r.content);
      if (problema) { obs.registrar({ tipo: 'guardrail', regra: 'saida', detalhe: problema }); return fim('bloqueado-saida', passo, 'Não posso entregar esta resposta.'); }
      return fim('concluido', passo, r.content);
    }
    if (tokens > op.maxTokens) return fim('limite-tokens', passo, 'Orçamento de tokens esgotado.');

    for (const c of r.toolCalls) {
      let veredito = guarda.avaliar(c);
      if (veredito.ok === 'aprovar') {
        const sim = await aprovar(c, `Ação sensível: ${c.name}`);
        obs.registrar({ tipo: 'aprovacao', nome: c.name, decisao: sim ? 'aprovada' : 'negada' });
        veredito = sim ? { ok: true } : { ok: false, motivo: 'A ação foi negada pelo usuário. Proponha uma alternativa.' };
      }
      if (veredito.ok !== true) {
        const motivo = (veredito as any).motivo as string;
        obs.registrar({ tipo: 'guardrail', regra: 'ferramenta', detalhe: motivo });
        msgs.push({ role: 'tool', toolCallId: c.id, content: `BLOQUEADO: ${motivo}` });
        continue;
      }
      const ti = Date.now();
      const o = await tools.executar(c);
      obs.registrar({ tipo: 'tool', passo, nome: c.name, ms: Date.now() - ti, erro: o.erro });
      msgs.push({ role: 'tool', toolCallId: c.id, content: o.erro ? `ERRO: ${o.texto}` : o.texto });
    }
  }
  return fim('limite-passos', op.maxPassos, 'Limite de passos atingido.');
}
