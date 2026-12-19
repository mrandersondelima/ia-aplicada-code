// src/okr/modelo.ts
import * as z from 'zod/v4';

export const KR = z.object({
  id: z.string(), texto: z.string().min(10),
  inicial: z.number(), meta: z.number(), atual: z.number(),
  unidade: z.string().default(''),
  fonteDados: z.string().min(3),                          // de onde vem o número (obrigatório!)
  confianca: z.number().min(0).max(1).default(0.5),       // confiança subjetiva de bater a meta
  tipo: z.enum(['aspiracional', 'compromisso']).default('aspiracional')
}).refine(k => k.inicial !== k.meta, { message: 'Inicial e meta não podem ser iguais' });

export const Objetivo = z.object({
  id: z.string(), texto: z.string().min(10), ciclo: z.string().regex(/^\d{4}-T[1-4]$/),    // ex.: 2027-T1
  dono: z.string(), krs: z.array(KR).min(1).max(5), iniciativas: z.array(z.string()).default([])
});
export type KRT = z.infer<typeof KR>; export type ObjetivoT = z.infer<typeof Objetivo>;

/** Progresso de 0 a 1 (pode passar de 1; limitamos). Funciona para metas que sobem OU descem. */
export function progressoKR(k: KRT): number {
  const p = (k.atual - k.inicial) / (k.meta - k.inicial);
  return Math.max(0, Math.min(1, p));
}
export const progressoObjetivo = (o: ObjetivoT) => o.krs.reduce((s, k) => s + progressoKR(k), 0) / o.krs.length;

/** “No ritmo”: compara o progresso com a fração do ciclo já decorrida. */
export function situacaoKR(k: KRT, fracaoCiclo: number): 'adiantado' | 'no-ritmo' | 'atrasado' | 'em-risco' {
  const p = progressoKR(k), esperado = fracaoCiclo;
  if (p >= esperado + 0.1) return 'adiantado';
  if (p >= esperado - 0.1) return 'no-ritmo';
  return p >= esperado - 0.3 ? 'atrasado' : 'em-risco';
}
