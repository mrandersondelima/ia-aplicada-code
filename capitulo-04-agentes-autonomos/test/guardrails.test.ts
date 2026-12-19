// test/guardrails.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as z from 'zod/v4';
import { LLMFalso } from '../src/llm.js';
import { Toolbox } from '../src/ferramentas.js';
import { Guarda, sempreNega } from '../src/guardrails.js';
import { Observador } from '../src/observador.js';
import { agenteSeguro } from '../src/agenteSeguro.js';

test('ação sensível negada não executa e o modelo é informado', async () => {
  let executou = false;
  const tools = new Toolbox().registrar({ nome: 'reembolsar', descricao: 'Reembolsa', args: z.object({ valor: z.number() }), executar: async () => { executou = true; return 'ok'; } });
  const guarda = new Guarda({ ferramentasPermitidas: new Set(['reembolsar']), precisaAprovacao: new Set(['reembolsar']) });
  const llm = new LLMFalso([
    { toolCalls: [{ id: '1', name: 'reembolsar', args: { valor: 50 } }] },
    { content: 'Entendi, não farei o reembolso.' }
  ]);
  const r = await agenteSeguro(llm, tools, guarda, sempreNega, new Observador(() => {}), 'Reembolse 50 reais');
  assert.equal(executou, false);
  assert.equal(r.motivo, 'concluido');
});
