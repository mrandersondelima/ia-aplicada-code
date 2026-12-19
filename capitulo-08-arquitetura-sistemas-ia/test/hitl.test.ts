// test/hitl.test.ts — humano no laço: auditoria encadeada, confiança e fila de revisão (capítulo 8).
// Execute: node --import tsx --test test/hitl.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jsonCanonico, mascararPII, TrilhaDeAuditoria } from '../src/hitl/auditoria.js';
import { decidirPorConfianca, confiancaConservadora, consistencia, calibracao, escolherLimiar } from '../src/hitl/confianca.js';
import { prioridade, ordenarFila } from '../src/hitl/fila-revisao.js';

test('JSON canônico ignora a ordem das chaves e valores undefined', () => {
  assert.equal(jsonCanonico({ b: 1, a: [2, { d: undefined, c: 3 }] }), '{"a":[2,{"c":3}],"b":1}');
  assert.equal(jsonCanonico({ x: 1, y: 2 }), jsonCanonico({ y: 2, x: 1 }));
});

test('máscara de CPF e e-mail em dados aninhados', () => {
  const r = mascararPII({ t: 'CPF 123.456.789-09 e a.b@loja.com.br', n: { cpf: '12345678909' }, num: 7 });
  assert.deepEqual(r, { t: 'CPF [CPF] e [EMAIL]', n: { cpf: '[CPF]' }, num: 7 });
});

test('trilha de auditoria encadeada detecta adulteração e remoção', () => {
  const nova = () => { const t = new TrilhaDeAuditoria({ agora: () => new Date('2027-01-01T10:00:00Z') });
    t.registrar('proposta', 'ana', { cpf: '123.456.789-09', valor: 10 }, 'T1'); t.registrar('aprovacao', 'bia', { ok: true }, 'T1'); t.registrar('execucao', 'sistema', { ok: true }, 'T2'); return t; };
  const t = nova();
  assert.deepEqual(t.verificar(), { integra: true });
  assert.equal(t.todos[0].dados.cpf, '[CPF]'); assert.equal(t.todos[0].hashAnterior, 'GENESIS'); assert.equal(t.todos[1].hashAnterior, t.todos[0].hash);
  assert.equal(t.consultar({ tarefaId: 'T1' }).length, 2); assert.equal(t.consultar({ ator: 'sistema' }).length, 1);
  const adulterada = nova(); (adulterada.todos[1].dados as any).ok = false;
  assert.deepEqual(adulterada.verificar(), { integra: false, primeiroInvalido: 2 });
  const removida = nova(); (removida.todos as any[]).splice(1, 1);
  assert.deepEqual(removida.verificar(), { integra: false, primeiroInvalido: 3 });
  const cortada = nova(); (cortada.todos as any[]).pop();
  assert.deepEqual(cortada.verificar(), { integra: true });                       // corte no fim só se detecta ancorando o último hash (como o comentário do código avisa)
});

test('faixas de confiança, consistência e calibração', () => {
  const f = { auto: 0.9, revisao: 0.6 };
  assert.deepEqual([0.95, 0.9, 0.7, 0.6, 0.59].map(c => decidirPorConfianca(c, f)), ['automatico', 'automatico', 'revisao', 'revisao', 'escalar']);
  assert.throws(() => decidirPorConfianca(0.5, { auto: 0.5, revisao: 0.9 }), /faixa/);
  assert.equal(confiancaConservadora([0.9, 0.6, 0.8]), 0.6); assert.equal(confiancaConservadora([]), 0);
  assert.deepEqual(consistencia(['Sim', 'sim ', 'não']), { resposta: 'sim', concordancia: 2 / 3 });
  assert.deepEqual(consistencia([]), { resposta: null, concordancia: 0 });
  const c = calibracao([{ confianca: 0.9, correto: true }, { confianca: 0.95, correto: false }, { confianca: 0.1, correto: true }, { confianca: 1, correto: true }]);
  assert.equal(c[4].n, 3); assert.equal(c[4].precisao, 2 / 3); assert.equal(c[0].precisao, 1); assert.equal(c[2].precisao, null);
});

test('escolha do limiar que minimiza o custo total', () => {
  const a = [[0.99, true], [0.97, true], [0.9, false], [0.85, true], [0.6, false], [0.55, true]].map(([confianca, correto]) => ({ confianca, correto })) as { confianca: number; correto: boolean }[];
  const { melhor, tabela } = escolherLimiar(a, 100, 5);
  assert.equal(melhor.limiar, 0.95); assert.equal(melhor.custoTotal, 20); assert.equal(melhor.erros, 0); assert.equal(melhor.revisadas, 4);
  assert.deepEqual(tabela.map(t => t.custoTotal), [200, 205, 110, 110, 110, 115, 20, 25]);
});

test('fila de revisão: aprovação dupla pesa mais e o envelhecimento sobe a prioridade', () => {
  const h = 3_600_000;
  assert.equal(prioridade({ exigidas: 2, criadaEm: 0 } as any, 4 * h), 50);
  assert.equal(prioridade({ exigidas: 1, criadaEm: 0 } as any, 0), 10);
  const fila = ordenarFila([{ id: 'novo', exigidas: 1, criadaEm: 10 * h }, { id: 'velho', exigidas: 1, criadaEm: 0 }, { id: 'duplo', exigidas: 2, criadaEm: 10 * h }] as any, 10 * h);
  assert.deepEqual(fila.map((p: any) => p.id), ['velho', 'duplo', 'novo']);
});
