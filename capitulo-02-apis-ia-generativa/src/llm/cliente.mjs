// src/llm/cliente.mjs
import OpenAI from 'openai';
import pino from 'pino';
import { config } from '../config.mjs';

const log = pino();
const PRECOS = { 'gpt-6-luna': { entrada: 0.15, saida: 0.60 } };   // US$/1M tokens (exemplo)

export function criarClienteLLM({ sdk = new OpenAI({ maxRetries: 3, timeout: 30_000 }) } = {}) {
  const gastoPorUsuario = new Map();       // em produção: Redis/banco, com data

  return {
    async json({ usuarioId, modelo = config.MODELO_PADRAO, system, usuario, schema, nomeSchema, maxTokens = 600 }) {
      if ((gastoPorUsuario.get(usuarioId) ?? 0) >= config.LIMITE_DIARIO_USD)
        throw Object.assign(new Error('limite de gasto diário atingido'), { status: 429 });

      const t0 = performance.now();
      const r = await sdk.chat.completions.create({
        model: modelo, temperature: 0, max_tokens: maxTokens,
        messages: [{ role: 'system', content: system }, { role: 'user', content: usuario }],
        response_format: { type: 'json_schema', json_schema: { name: nomeSchema, strict: true, schema } },
      });

      const escolha = r.choices[0];
      if (escolha.finish_reason !== 'stop') throw new Error(`resposta incompleta: ${escolha.finish_reason}`);

      const p = PRECOS[modelo];
      const custo = p ? (r.usage.prompt_tokens * p.entrada + r.usage.completion_tokens * p.saida) / 1e6 : 0;
      gastoPorUsuario.set(usuarioId, (gastoPorUsuario.get(usuarioId) ?? 0) + custo);
      log.info({ evento: 'llm.ok', usuarioId, modelo, tokens: r.usage, custo,
                 ms: Math.round(performance.now() - t0) });

      return JSON.parse(escolha.message.content);
    },
  };
}
