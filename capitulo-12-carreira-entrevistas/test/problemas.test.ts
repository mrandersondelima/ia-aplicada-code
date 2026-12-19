// test/problemas.test.ts — executa os "testes à mão" da seção 12.5.3.
// Antes, salve cada solução do livro em src/: cosseno.ts (cosseno, topK), retentativas.ts (comRetentativas), json.ts (extrairJson).
// Execute: node --import tsx --test test/problemas.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cosseno, topK } from '../src/cosseno.js';
import { comRetentativas } from '../src/retentativas.js';
import { extrairJson } from '../src/json.js';

test('A: cosseno e top-k (valores do livro)', () => {
  const docs = [{ id: 'd1', vetor: [1, 0] }, { id: 'd2', vetor: [1, 1] }, { id: 'd3', vetor: [0, 1] }];
  assert.equal(cosseno([1, 0], [1, 0]), 1);
  assert.ok(Math.abs(cosseno([1, 0], [1, 1]) - Math.SQRT1_2) < 1e-12);
  assert.deepEqual(topK([1, 0], docs, 2).map(r => r.id), ['d1', 'd2']);
  assert.equal(topK([1, 0], docs, 10).length, 3);
  assert.deepEqual(topK([1, 0], [...docs, { id: 'd0', vetor: [0, 0] }], 4).map(r => r.id), ['d1', 'd2', 'd0', 'd3']);   // empate em 0 → desempate por id
  assert.equal(cosseno([0, 0], [1, 1]), 0);
  assert.throws(() => cosseno([1], [1, 2]), /dimensões/); assert.throws(() => topK([1], [], 0), /k inválido/);
});

test('B: retentativas com espera exponencial', async () => {
  const esperas: number[] = []; const dormir = async (ms: number) => { esperas.push(ms); };
  let n = 0;
  assert.equal(await comRetentativas(async () => { if (++n < 4) throw new Error('x'); return 'ok'; }, { max: 4, baseMs: 100, dormir }), 'ok');
  assert.deepEqual(esperas, [100, 200, 400]);
  esperas.length = 0; n = 0;
  await assert.rejects(comRetentativas(async () => { n++; throw new Error(`falha ${n}`); }, { max: 4, baseMs: 100, dormir }), /falha 4/);
  assert.equal(n, 4); assert.deepEqual(esperas, [100, 200, 400]);
  esperas.length = 0; n = 0;
  await assert.rejects(comRetentativas(async () => { n++; throw new Error('fatal'); }, { dormir, ehTransitorio: () => false }), /fatal/);
  assert.equal(n, 1); assert.deepEqual(esperas, []);
});

test('C: extrair JSON, incluindo a limitação conhecida', () => {
  assert.deepEqual(extrairJson('Aqui: {"a":[1,2]} fim'), { a: [1, 2] });
  assert.throws(() => extrairJson('sem json'), /sem JSON/);
  assert.throws(() => extrairJson('{"a":'), /JSON incompleto/);
  assert.throws(() => extrairJson('x [1,2] y [3] z'), SyntaxError);          // limitação descrita no livro
});
