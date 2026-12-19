// src/avaliacao/robustez.ts
import { mulberry32 } from './estatistica.js';

export type Perturbacao = (texto: string) => string;

const semAcentos: Perturbacao = t => t.normalize('NFD').replace(/\p{M}/gu, '');
const maiusculas: Perturbacao = t => t.toUpperCase();
const saudacao: Perturbacao = t => `Oi, tudo bem? ${t}`;
const semPontuacao: Perturbacao = t => t.replace(/[.,;:!?]/g, '');
/** Troca duas letras vizinhas em uma palavra de 4 ou mais letras (determinístico por semente). */
export const comErroDeDigitacao = (semente = 1): Perturbacao => t => {
  const rng = mulberry32(semente);
  const palavras = t.split(' ');
  const candidatas = palavras.map((p, i) => (p.length >= 4 ? i : -1)).filter(i => i >= 0);
  if (candidatas.length === 0) return t;
  const i = candidatas[Math.floor(rng() * candidatas.length)], p = palavras[i], j = 1 + Math.floor(rng() * (p.length - 2));
  palavras[i] = p.slice(0, j) + p[j + 1] + p[j] + p.slice(j + 2);
  return palavras.join(' ');
};

export const PERTURBACOES: Record<string, Perturbacao> = { semAcentos, maiusculas, saudacao, semPontuacao, erroDeDigitacao: comErroDeDigitacao(7) };

/** Queda de acerto (em pontos) por perturbação, em relação ao texto original. */
export async function quedaPorPerturbacao(textos: string[], acertou: (texto: string, indice: number) => Promise<boolean>, perturbacoes = PERTURBACOES) {
  const original = await Promise.all(textos.map((t, i) => acertou(t, i)));
  const taxa0 = original.filter(Boolean).length / textos.length;
  const saida: Record<string, number> = {};
  for (const [nome, f] of Object.entries(perturbacoes)) {
    const r = await Promise.all(textos.map((t, i) => acertou(f(t), i)));
    saida[nome] = taxa0 - r.filter(Boolean).length / textos.length;
  }
  return { taxaOriginal: taxa0, quedas: saida };
}
