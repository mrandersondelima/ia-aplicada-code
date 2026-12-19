// src/llm.ts
export interface ToolCall { id: string; name: string; args: Record<string, unknown>; }
export interface Msg {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  toolCalls?: ToolCall[];   // quando o assistant pede ferramentas
  toolCallId?: string;      // quando role = 'tool': a qual pedido responde
}
export interface ToolSpec { name: string; description: string; schema: Record<string, unknown>; }
export interface Resposta { content: string; toolCalls: ToolCall[]; tokens?: number; }

export interface LLM {
  chat(msgs: Msg[], tools?: ToolSpec[]): Promise<Resposta>;
}

// LLM falso e determinístico, para estudo e testes: devolve respostas pré-programadas em ordem.
export class LLMFalso implements LLM {
  public chamadas: Msg[][] = [];
  constructor(private roteiro: Array<Partial<Resposta> | ((msgs: Msg[]) => Partial<Resposta>)>) {}
  async chat(msgs: Msg[]): Promise<Resposta> {
    this.chamadas.push(structuredClone(msgs));
    const item = this.roteiro.shift();
    if (!item) throw new Error('LLMFalso: roteiro acabou');
    const r = typeof item === 'function' ? item(msgs) : item;
    return { content: r.content ?? '', toolCalls: r.toolCalls ?? [], tokens: r.tokens ?? 0 };
  }
}
