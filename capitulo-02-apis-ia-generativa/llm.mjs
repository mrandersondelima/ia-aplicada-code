// llm.mjs — interface única: gerar({ system, prompt, temperatura, maxTokens }) -> { texto, uso }
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

const provedores = {
  openai: {
    cliente: new OpenAI(),
    async gerar({ modelo, system, prompt, temperatura = 0.2, maxTokens = 800 }) {
      const r = await this.cliente.chat.completions.create({
        model: modelo, temperature: temperatura, max_tokens: maxTokens,
        messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }],
      });
      return { texto: r.choices[0].message.content,
               uso: { entrada: r.usage.prompt_tokens, saida: r.usage.completion_tokens } };
    },
  },
  anthropic: {
    cliente: new Anthropic(),
    async gerar({ modelo, system, prompt, temperatura = 0.2, maxTokens = 800 }) {
      const r = await this.cliente.messages.create({
        model: modelo, temperature: temperatura, max_tokens: maxTokens, system,
        messages: [{ role: 'user', content: prompt }],
      });
      return { texto: r.content.filter(b => b.type === 'text').map(b => b.text).join(''),
               uso: { entrada: r.usage.input_tokens, saida: r.usage.output_tokens } };
    },
  },
};

export const gerar = (provedor, args) => provedores[provedor].gerar(args);
