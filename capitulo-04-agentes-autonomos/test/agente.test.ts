// test/agente.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as z from 'zod/v4';
import { LLMFalso } from '../src/llm.js';
import { Toolbox } from '../src/ferramentas.js';
import { rodarAgente } from '../src/agente.js';

const tools = new Toolbox().registrar({
  nome: 'somar', descricao: 'Soma dois números', args: z.object({ a: z.number(), b: z.number() }),
  executar: async ({ a, b }) => String(a + b)
});

test('agente usa a ferramenta e conclui', async () => {
  const llm = new LLMFalso([
    { toolCalls: [{ id: 't1', name: 'somar', args: { a: 2, b: 3 } }] },
    msgs => ({ content: `O resultado é ${msgs.at(-1)!.content}.` })      // lê o resultado da tool
  ]);
  const r = await rodarAgente(llm, tools, 'Quanto é 2+3?');
  assert.equal(r.motivo, 'concluido');
  assert.equal(r.resposta, 'O resultado é 5.');
  assert.equal(r.passos, 2);
});

test('erro de argumento volta ao modelo, não derruba o agente', async () => {
  const llm = new LLMFalso([
    { toolCalls: [{ id: 't1', name: 'somar', args: { a: 'dois', b: 3 } }] },
    { content: 'Desculpe, não consegui.' }
  ]);
  const r = await rodarAgente(llm, tools, 'Some dois com 3');
  assert.match(r.historico.find(m => m.role === 'tool')!.content, /^ERRO/);
});

test('limite de passos impede laço infinito', async () => {
  const loop = Array.from({ length: 20 }, (_, i) => ({ toolCalls: [{ id: `t${i}`, name: 'somar', args: { a: 1, b: 1 } }] }));
  const r = await rodarAgente(new LLMFalso(loop), tools, 'x', { maxPassos: 3 });
  assert.equal(r.motivo, 'limite-passos');
});
