// src/estruturado.ts
import * as z from 'zod/v4';
import type { LLM, Mensagem } from './llm.js';

export async function pedirJSON<T extends z.ZodType>(llm: LLM, esquema: T, msgs: Mensagem[], tentativas = 2): Promise<z.infer<T>> {
  let historico = [...msgs]; let ultimoErro = '';
  for (let i = 0; i < tentativas; i++) {
    const r = await llm.chat(historico);
    const bruto = r.content.match(/\{[\s\S]*\}|\[[\s\S]*\]/)?.[0] ?? '';
    try {
      const parsed = esquema.safeParse(JSON.parse(bruto));
      if (parsed.success) return parsed.data;
      ultimoErro = parsed.error.message;
    } catch (e) { ultimoErro = `JSON inválido: ${(e as Error).message}`; }
    historico = [...msgs, { role: 'assistant', content: r.content }, { role: 'user', content: `Sua resposta não passou na validação: ${ultimoErro.slice(0, 500)}. Corrija e devolva apenas o JSON.` }];
  }
  throw new Error(`Saída inválida após ${tentativas} tentativas: ${ultimoErro}`);
}
