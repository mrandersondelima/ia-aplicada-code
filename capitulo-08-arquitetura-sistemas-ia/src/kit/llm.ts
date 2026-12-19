// src/kit/llm.ts
export interface Msg { role: 'system' | 'user' | 'assistant' | 'tool'; content: string }
export interface Resposta { conteudo: string; tokensEntrada: number; tokensSaida: number; modelo: string; custoUSD: number; latenciaMs: number }
export interface LLM { nome: string; chat(msgs: Msg[], opcoes?: { sinal?: AbortSignal; temperatura?: number }): Promise<Resposta> }

export const contarTokens = (s: string) => Math.ceil(s.length / 4);             // aproximação: ~4 caracteres por token

export interface Precos { entradaPorMilhao: number; saidaPorMilhao: number }
export const custo = (tIn: number, tOut: number, p: Precos) => +(tIn * p.entradaPorMilhao / 1e6 + tOut * p.saidaPorMilhao / 1e6).toFixed(6);

export interface ConfigFalso {
  nome?: string; precos?: Precos; latenciaBaseMs?: number; msPorTokenSaida?: number;
  taxaFalha?: number;                                  // 0..1 (erros transitórios)
  responder?: (msgs: Msg[]) => string;                  // lógica da resposta falsa
  dormir?: (ms: number) => Promise<void>;               // injetável para testes rápidos
  aleatorio?: () => number;
}

export class ErroTransitorio extends Error { constructor(m = 'falha transitória') { super(m); this.name = 'ErroTransitorio'; } }

export function llmFalso(c: ConfigFalso = {}): LLM {
  const precos = c.precos ?? { entradaPorMilhao: 3, saidaPorMilhao: 15 };
  const dormir = c.dormir ?? ((ms: number) => new Promise(r => setTimeout(r, ms)));
  const rnd = c.aleatorio ?? Math.random;
  return {
    nome: c.nome ?? 'falso',
    async chat(msgs, o) {
      if (rnd() < (c.taxaFalha ?? 0)) throw new ErroTransitorio();
      const texto = (c.responder ?? (m => `Resposta simulada para: ${m.at(-1)?.content.slice(0, 40)}`))(msgs);
      const tIn = msgs.reduce((s, m) => s + contarTokens(m.content), 0), tOut = contarTokens(texto);
      const lat = (c.latenciaBaseMs ?? 300) + tOut * (c.msPorTokenSaida ?? 5);
      if (o?.sinal?.aborted) throw new Error('cancelado');
      await dormir(lat);
      if (o?.sinal?.aborted) throw new Error('cancelado');
      return { conteudo: texto, tokensEntrada: tIn, tokensSaida: tOut, modelo: c.nome ?? 'falso', custoUSD: custo(tIn, tOut, precos), latenciaMs: lat };
    }
  };
}
