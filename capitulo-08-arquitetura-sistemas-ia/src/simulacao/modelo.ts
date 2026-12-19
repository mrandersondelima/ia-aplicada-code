// src/simulacao/modelo.ts
import { mulberry32 } from './prng.js';

export type Complexidade = 'simples' | 'media' | 'dificil';
export type Nivel = 'pequeno' | 'medio' | 'grande';
export const NIVEIS: Nivel[] = ['pequeno', 'medio', 'grande'];

export interface ConfigNivel { entradaUSDporM: number; saidaUSDporM: number; latenciaMs: number; pSucesso: Record<Complexidade, number> }

/** Valores FICTÍCIOS e redondos, para conferência à mão. Substitua pelos seus, medidos. */
export const CATALOGO: Record<Nivel, ConfigNivel> = {
  pequeno: { entradaUSDporM: 0.25, saidaUSDporM: 1.25, latenciaMs: 600, pSucesso: { simples: 0.95, media: 0.70, dificil: 0.30 } },
  medio: { entradaUSDporM: 3, saidaUSDporM: 15, latenciaMs: 1800, pSucesso: { simples: 0.98, media: 0.92, dificil: 0.65 } },
  grande: { entradaUSDporM: 15, saidaUSDporM: 75, latenciaMs: 4500, pSucesso: { simples: 0.99, media: 0.97, dificil: 0.90 } }
};

export interface Cenario { requisicoes: number; mix: Record<Complexidade, number>; tokensEntradaMedios: number; tokensSaidaMedios: number }
export const CENARIO_LOJA: Cenario = { requisicoes: 100_000, mix: { simples: 0.6, media: 0.3, dificil: 0.1 }, tokensEntradaMedios: 1500, tokensSaidaMedios: 400 };

export interface Requisicao { complexidade: Complexidade; tokensEntrada: number; tokensSaida: number; u: number }

export function gerarCarga(c: Cenario, rng: () => number): Requisicao[] {
  if (Math.abs(c.mix.simples + c.mix.media + c.mix.dificil - 1) > 1e-9) throw new Error('O mix deve somar 1');
  const carga: Requisicao[] = [];
  for (let i = 0; i < c.requisicoes; i++) {
    const x = rng();
    const complexidade: Complexidade = x < c.mix.simples ? 'simples' : x < c.mix.simples + c.mix.media ? 'media' : 'dificil';
    // Multiplicador uniforme em [0,5; 1,5): média 1, ou seja, varia sem alterar a média pedida.
    carga.push({ complexidade, tokensEntrada: Math.round(c.tokensEntradaMedios * (0.5 + rng())), tokensSaida: Math.round(c.tokensSaidaMedios * (0.5 + rng())), u: rng() });
  }
  return carga;
}

export const custoChamada = (n: Nivel, tIn: number, tOut: number) => (tIn * CATALOGO[n].entradaUSDporM + tOut * CATALOGO[n].saidaUSDporM) / 1_000_000;

export { mulberry32 };
