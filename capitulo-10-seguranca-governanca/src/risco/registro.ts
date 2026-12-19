// src/risco/registro.ts
export type Nivel = 'baixo' | 'medio' | 'alto' | 'critico';
export type Tratamento = 'tratar' | 'transferir' | 'evitar' | 'aceitar';

export interface Controle { descricao: string; reduzProbabilidade?: number; reduzImpacto?: number }   // reduzem a escala em N pontos
export interface Risco {
  id: string; descricao: string; dono: string;
  probabilidade: number; impacto: number;            // 1 a 5, inerentes
  controles: Controle[]; tratamento: Tratamento;
}

const entre1e5 = (n: number) => Number.isInteger(n) && n >= 1 && n <= 5;

export const pontuacao = (p: number, i: number): number => {
  if (!entre1e5(p) || !entre1e5(i)) throw new Error('Probabilidade e impacto devem ser inteiros de 1 a 5');
  return p * i;
};

export const nivel = (pontos: number): Nivel => (pontos <= 4 ? 'baixo' : pontos <= 9 ? 'medio' : pontos <= 15 ? 'alto' : 'critico');

/** Risco residual: aplica as reduções dos controles, sem passar de 1 em cada eixo. */
export function residual(r: Risco) {
  const p = Math.max(1, r.probabilidade - r.controles.reduce((s, c) => s + (c.reduzProbabilidade ?? 0), 0));
  const i = Math.max(1, r.impacto - r.controles.reduce((s, c) => s + (c.reduzImpacto ?? 0), 0));
  const pontos = pontuacao(p, i);
  return { probabilidade: p, impacto: i, pontos, nivel: nivel(pontos) };
}

export const ordenarPorResidual = (rs: Risco[]) => [...rs].sort((a, b) => residual(b).pontos - residual(a).pontos);

// Exemplo: injeção de prompt no assistente: p=4, i=4 -> 16 (critico).
// Controles: filtros de entrada/saída (-1 em p), ferramentas com menor privilégio (-1 em p e -1 em i).
// Residual: p=2, i=3 -> 6 (medio).
