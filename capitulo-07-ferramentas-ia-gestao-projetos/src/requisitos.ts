// src/requisitos.ts
import * as z from 'zod/v4';

export const Cenario = z.object({
  titulo: z.string().min(3),
  dado: z.array(z.string().min(3)).min(1),
  quando: z.array(z.string().min(3)).min(1),
  entao: z.array(z.string().min(3)).min(1)
});

export const Historia = z.object({
  titulo: z.string().min(5).max(120),
  papel: z.string().min(2),
  quero: z.string().min(5),
  para: z.string().min(5),                                // o benefício é obrigatório
  criterios: z.array(Cenario).min(1).max(8),
  citacaoOrigem: z.string().default(''),                   // trecho literal da fonte; vazio = suposição
  suposicoes: z.array(z.string()).default([]),
  naoFuncionais: z.array(z.string()).default([])
});

export const Epico = z.object({
  titulo: z.string().min(5).max(120),
  objetivo: z.string().min(10),
  historias: z.array(Historia).min(1).max(15)
});

export const Extracao = z.object({
  epicos: z.array(Epico).min(1),
  perguntasEmAberto: z.array(z.object({ pergunta: z.string().min(5), motivo: z.string().min(5) })).default([])
});
export type ExtracaoT = z.infer<typeof Extracao>;
export type HistoriaT = z.infer<typeof Historia>;
