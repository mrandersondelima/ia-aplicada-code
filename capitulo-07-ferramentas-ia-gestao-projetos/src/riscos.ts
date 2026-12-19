// src/riscos.ts
import * as z from 'zod/v4';

export const Categoria = z.enum(['tecnico', 'prazo', 'custo', 'escopo', 'pessoas', 'fornecedor', 'legal', 'seguranca', 'negocio']);
export const Resposta = z.enum(['evitar', 'mitigar', 'transferir', 'aceitar']);

export const Risco = z.object({
  id: z.string(),
  descricao: z.string().min(20),                  // causa → evento → efeito
  categoria: Categoria,
  probabilidade: z.number().int().min(1).max(5),
  impacto: z.number().int().min(1).max(5),
  resposta: Resposta,
  mitigacao: z.string().min(10),
  contingencia: z.string().default(''),
  gatilho: z.string().default(''),
  dono: z.string().min(1),
  status: z.enum(['aberto', 'mitigando', 'ocorreu', 'fechado']).default('aberto'),
  proximaRevisao: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  impactoFinanceiro: z.number().nonnegative().optional()      // em moeda, para o valor esperado
});
export type RiscoT = z.infer<typeof Risco>;

export const pontuacao = (r: Pick<RiscoT, 'probabilidade' | 'impacto'>) => r.probabilidade * r.impacto;

export function nivel(p: number): 'baixo' | 'medio' | 'alto' | 'critico' {
  return p >= 15 ? 'critico' : p >= 10 ? 'alto' : p >= 5 ? 'medio' : 'baixo';
}

/** Valor monetário esperado: probabilidade × impacto financeiro. Mapeia a escala 1-5 para percentuais. */
const PROB = { 1: 0.05, 2: 0.15, 3: 0.3, 4: 0.5, 5: 0.75 } as const;
export const vme = (r: RiscoT) => r.impactoFinanceiro === undefined ? null : +(PROB[r.probabilidade as 1 | 2 | 3 | 4 | 5] * r.impactoFinanceiro).toFixed(2);

/** Matriz 5x5 de calor: contagem de riscos abertos por (probabilidade, impacto). */
export function matriz(riscos: RiscoT[]) {
  const m = Array.from({ length: 5 }, () => Array(5).fill(0) as number[]);
  for (const r of riscos.filter(x => x.status !== 'fechado')) m[5 - r.probabilidade][r.impacto - 1]++;     // linha 0 = probabilidade 5
  return m;
}

export function riscosVencidos(riscos: RiscoT[], hoje = new Date().toISOString().slice(0, 10)) {
  return riscos.filter(r => r.status !== 'fechado' && r.proximaRevisao < hoje);
}
