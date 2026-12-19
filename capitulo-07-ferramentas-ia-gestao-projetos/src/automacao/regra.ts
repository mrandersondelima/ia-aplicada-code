// src/automacao/regra.ts
import * as z from 'zod/v4';

export const Condicao = z.object({
  campo: z.enum(['tipo', 'prioridade', 'status', 'rotulos', 'responsavel', 'pontos']),
  operador: z.enum(['igual', 'diferente', 'contem', 'maior', 'menor']),
  valor: z.union([z.string(), z.number()])
});

export const Acao = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('avisar'), canal: z.string().regex(/^#[a-z0-9_-]+$/), mensagem: z.string().min(3).max(500) }),
  z.object({ tipo: z.literal('atribuir'), pessoa: z.string().min(1) }),
  z.object({ tipo: z.literal('adicionar-rotulo'), rotulo: z.string().min(1).max(40) }),
  z.object({ tipo: z.literal('comentar'), texto: z.string().min(3).max(500) })
  // Acoes destrutivas (apagar, fechar em massa) NAO existem na DSL: o modelo nao consegue pedir o que nao existe
]);

export const Regra = z.object({
  nome: z.string().min(3).max(80),
  gatilho: z.enum(['ticket-criado', 'ticket-atualizado', 'status-mudou']),
  condicoes: z.array(Condicao).max(5),
  acoes: z.array(Acao).min(1).max(4)
});
export type RegraT = z.infer<typeof Regra>;
