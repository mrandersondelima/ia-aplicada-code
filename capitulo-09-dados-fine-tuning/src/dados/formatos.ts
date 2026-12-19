// src/dados/formatos.ts
import type { ExemploChat } from './esquema.js';

export const exemploParaOpenAI = (e: ExemploChat) => ({ messages: e.messages });

/** Formato de conversa no estilo Gemini (campos conforme a documentação da época da escrita; confira antes de usar). */
export function exemploParaGemini(e: ExemploChat) {
  const sistema = e.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
  const contents = e.messages.filter(m => m.role !== 'system').map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }));
  return sistema ? { systemInstruction: { role: 'system', parts: [{ text: sistema }] }, contents } : { contents };
}
