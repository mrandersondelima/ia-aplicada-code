// src/kit/roteirizado.ts
import type { LLM, Msg, Resposta } from './llm.js';
import { contarTokens, custo } from './llm.js';

export function llmRoteirizado(respostas: string[], nome = 'roteirizado'): LLM & { chamadas: Msg[][] } {
  const chamadas: Msg[][] = []; let i = 0;
  return {
    nome, chamadas,
    async chat(msgs): Promise<Resposta> {
      chamadas.push(msgs.map(m => ({ ...m })));
      if (i >= respostas.length) throw new Error('Roteiro esgotado');
      const conteudo = respostas[i++];
      const tIn = msgs.reduce((s, m) => s + contarTokens(m.content), 0), tOut = contarTokens(conteudo);
      return { conteudo, tokensEntrada: tIn, tokensSaida: tOut, modelo: nome, custoUSD: custo(tIn, tOut, { entradaPorMilhao: 3, saidaPorMilhao: 15 }), latenciaMs: 0 };
    }
  };
}

// Uso: o agente consulta o pedido P-1001 da Ana e responde.
// const llm = llmRoteirizado([
//   '{"pensamento":"preciso do status","acao":{"ferramenta":"consultar_pedido","args":{"numero":"P-1001"}}}',
//   '{"pensamento":"tenho o dado","final":"Seu pedido P-1001 está em transporte, previsão 22/12."}'
// ]);
// const r = await reagir('Onde está o pedido P-1001?', { llm, caixa: caixaDaLoja(), ctx: { usuario: 'ana', permissoes: new Set() } });
