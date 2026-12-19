// src/llm.ts
export interface Mensagem { role: 'system' | 'user' | 'assistant'; content: string }
export interface LLM { chat(msgs: Mensagem[]): Promise<{ content: string; tokens?: { entrada: number; saida: number } }> }

/** Modelo falso para testes: devolve respostas pré-programadas em ordem. */
export class LLMFalso implements LLM {
  chamadas: Mensagem[][] = [];
  constructor(private respostas: string[]) {}
  async chat(msgs: Mensagem[]) { this.chamadas.push(msgs); return { content: this.respostas.shift() ?? '{}' }; }
}
