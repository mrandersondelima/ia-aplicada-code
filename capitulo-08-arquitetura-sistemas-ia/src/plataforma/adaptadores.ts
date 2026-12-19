// src/plataforma/adaptadores.ts
import { custo, type LLM, type Precos } from '../kit/llm.js';

/** Formato (fictício) do provedor X. Nada fora deste arquivo deve conhecê-lo. */
interface RespostaProvedorX { choices: { text: string }[]; usage: { in: number; out: number } }
interface ClienteProvedorX { gerar(req: { prompt: string; temp: number }): Promise<RespostaProvedorX> }

export function adaptarProvedorX(cliente: ClienteProvedorX, modelo: string, precos: Precos): LLM {
  return { nome: `x:${modelo}`, async chat(msgs, op) {
    const inicio = Date.now();
    const r = await cliente.gerar({ prompt: msgs.map(m => `${m.role}: ${m.content}`).join('\n'), temp: op?.temperatura ?? 0 });
    return { conteudo: r.choices[0]?.text ?? '', tokensEntrada: r.usage.in, tokensSaida: r.usage.out, modelo, custoUSD: custo(r.usage.in, r.usage.out, precos), latenciaMs: Date.now() - inicio };
  } };
}

export type FabricaLLM = (cfg: Record<string, unknown>) => LLM;

/** Constrói o modelo a partir de uma configuração (por exemplo, lida de um arquivo ou do registro de configurações). */
export function criarDeConfig(cfg: { tipo: string; [k: string]: unknown }, fabricas: Record<string, FabricaLLM>): LLM {
  const f = fabricas[cfg.tipo];
  if (!f) throw new Error(`Tipo de provedor desconhecido: ${cfg.tipo}`);
  return f(cfg);
}
