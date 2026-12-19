// src/llmAnthropic.ts  (npm install @anthropic-ai/sdk)
import Anthropic from '@anthropic-ai/sdk';
import type { LLM, Msg, ToolSpec, Resposta } from './llm.js';

export class LLMAnthropic implements LLM {
  private cli = new Anthropic();   // lê ANTHROPIC_API_KEY
  constructor(private modelo = process.env.MODELO ?? 'claude-sonnet-5-5') {}

  async chat(msgs: Msg[], tools: ToolSpec[] = []): Promise<Resposta> {
    const system = msgs.filter(m => m.role === 'system').map(m => m.content).join('\n');
    const conv: any[] = [];
    for (const m of msgs.filter(m => m.role !== 'system')) {
      if (m.role === 'tool') {
        conv.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: m.toolCallId, content: m.content }] });
      } else if (m.role === 'assistant' && m.toolCalls?.length) {
        conv.push({ role: 'assistant', content: [
          ...(m.content ? [{ type: 'text', text: m.content }] : []),
          ...m.toolCalls.map(t => ({ type: 'tool_use', id: t.id, name: t.name, input: t.args }))
        ] });
      } else {
        conv.push({ role: m.role, content: m.content });
      }
    }
    const r = await this.cli.messages.create({
      model: this.modelo, max_tokens: 1024, system,
      tools: tools.map(t => ({ name: t.name, description: t.description, input_schema: t.schema as any })),
      messages: conv
    });
    return {
      content: r.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('\n'),
      toolCalls: r.content.filter((b: any) => b.type === 'tool_use').map((b: any) => ({ id: b.id, name: b.name, args: b.input })),
      tokens: (r.usage?.input_tokens ?? 0) + (r.usage?.output_tokens ?? 0)
    };
  }
}
