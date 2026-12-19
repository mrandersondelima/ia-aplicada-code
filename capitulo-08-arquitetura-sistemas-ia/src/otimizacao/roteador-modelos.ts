// src/otimizacao/roteador-modelos.ts
import type { LLM, Msg, Resposta } from '../kit/llm.js';

export type NomeNivel = 'pequeno' | 'medio' | 'grande';
export type Complexidade = 'simples' | 'media' | 'dificil';
const ORDEM: NomeNivel[] = ['pequeno', 'medio', 'grande'];
const MAPA: Record<Complexidade, NomeNivel> = { simples: 'pequeno', media: 'medio', dificil: 'grande' };

/** Sinais baratos, sem IA, para estimar a dificuldade de uma pergunta. */
export function estimarComplexidade(pergunta: string, o: { ferramentas?: number; temContextoLongo?: boolean } = {}): Complexidade {
  const palavras = pergunta.trim().split(/\s+/).filter(Boolean).length;
  let pontos = 0;
  if (palavras > 60) pontos += 2; else if (palavras > 20) pontos += 1;
  if (/\b(compare|comparar|analise|justifique|passo a passo|calcule|por que)\b/i.test(pergunta)) pontos += 2;
  if ((o.ferramentas ?? 0) > 1) pontos += 1;
  if (o.temContextoLongo) pontos += 1;
  return pontos >= 4 ? 'dificil' : pontos >= 2 ? 'media' : 'simples';
}

export class RoteadorDeModelos {
  gastoUSD = 0; contagem: Record<NomeNivel, number> = { pequeno: 0, medio: 0, grande: 0 };
  constructor(private niveis: Record<NomeNivel, LLM>, private o: { orcamentoUSD?: number } = {}) {}

  escolher(c: Complexidade, r: { exigirGrande?: boolean } = {}): NomeNivel {
    if (r.exigirGrande) return 'grande';                                                            // regra de negócio manda mais que o orçamento
    let n = MAPA[c];
    if (this.o.orcamentoUSD !== undefined && this.gastoUSD >= this.o.orcamentoUSD * 0.8) n = ORDEM[Math.max(0, ORDEM.indexOf(n) - 1)];   // perto do teto: rebaixa um nível
    return n;
  }
  async chamar(msgs: Msg[], c: Complexidade, r: { exigirGrande?: boolean } = {}): Promise<{ resposta: Resposta; nivel: NomeNivel }> {
    const nivel = this.escolher(c, r);
    const resposta = await this.niveis[nivel].chat(msgs, { temperatura: 0 });
    this.gastoUSD += resposta.custoUSD; this.contagem[nivel]++;
    return { resposta, nivel };
  }
}

/** Cascata: sobe de nível enquanto a verificação reprovar. A verificação deve ser por código sempre que possível. */
export async function cascata(msgs: Msg[], niveis: { nome: NomeNivel; llm: LLM }[], aceitar: (texto: string) => boolean, sinal?: AbortSignal) {
  if (!niveis.length) throw new Error('Nenhum nível configurado');
  const tentativas: { nivel: NomeNivel; custoUSD: number; aceita: boolean }[] = []; let total = 0;
  for (let i = 0; i < niveis.length; i++) {
    const r = await niveis[i].llm.chat(msgs, { sinal, temperatura: 0 }); total += r.custoUSD;
    const ok = aceitar(r.conteudo); tentativas.push({ nivel: niveis[i].nome, custoUSD: r.custoUSD, aceita: ok });
    if (ok || i === niveis.length - 1) return { resposta: r, nivelFinal: niveis[i].nome, aceita: ok, tentativas, custoTotalUSD: total };
  }
  throw new Error('inalcançável');
}
