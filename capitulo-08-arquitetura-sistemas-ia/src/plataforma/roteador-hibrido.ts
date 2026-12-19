// src/plataforma/roteador-hibrido.ts
import type { LLM } from '../kit/llm.js';
import type { Classificacao } from './politicas.js';

export interface Destino { nome: string; llm: LLM; aceita: Classificacao[]; custoRelativo: number }

/** Escolhe o destino MAIS BARATO que aceita a classificação dos dados. Sem destino possível, falha fechada (nada sai). */
export function escolherDestino(destinos: Destino[], classificacao: Classificacao): Destino {
  const ok = destinos.filter(d => d.aceita.includes(classificacao)).sort((a, b) => a.custoRelativo - b.custoRelativo);
  if (!ok.length) throw new Error(`Nenhum destino aceita dados da classe "${classificacao}"`);
  return ok[0];
}

export function llmHibrido(destinos: Destino[], classificar: (texto: string) => Classificacao): LLM {
  return { nome: 'hibrido', async chat(msgs, op) {
    const texto = msgs.map(m => m.content).join('\n');
    const classe = classificar(texto);                       // a classificação vem de CÓDIGO e regras (por exemplo, detecção de CPF), não do modelo
    return escolherDestino(destinos, classe).llm.chat(msgs, op);
  } };
}
