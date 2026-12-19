// src/dados/esquema.ts
import * as z from 'zod/v4';

export const Mensagem = z.object({ role: z.enum(['system', 'user', 'assistant']), content: z.string().min(1) });
export const ExemploChat = z.object({ messages: z.array(Mensagem).min(2) }).superRefine((v, ctx) => {
  const ultimo = v.messages[v.messages.length - 1];
  if (ultimo.role !== 'assistant') ctx.addIssue({ code: 'custom', message: 'A última mensagem deve ser do assistant (a resposta a aprender)' });
  if (!v.messages.some(m => m.role === 'user')) ctx.addIssue({ code: 'custom', message: 'Falta uma mensagem do user' });
});
export type ExemploChat = z.infer<typeof ExemploChat>;
