// test/numeros.test.ts — conferência dos cálculos do capítulo 10 (justiça, explicabilidade, risco, custos).
// Execute: node --import tsx --test test/numeros.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shapleyExato, shapleyDeModelo } from '../src/explicabilidade/shapley.js';
import { importanciaPorPermutacao } from '../src/explicabilidade/permutacao.js';
import { metricasPorGrupo, comparar, passaQuatroQuintos, testeDeDuasProporcoes } from '../src/justica/metricas.js';
import { pesosDeReponderacao } from '../src/justica/reponderacao.js';
import { erroDeCalibracao } from '../src/humano/calibracao.js';
import { pontuacao, nivel, residual, ordenarPorResidual } from '../src/risco/registro.js';
import { pseudonimizar, restaurar, vazou } from '../src/seguranca/pseudonimizacao.js';
import { custoTokens, custoMensalModelo, custoComTiering, totalMensal, participacao, retornoSobreInvestimento, payback, taxaDeEquilibrio } from '../src/custos/tco.js';

const perto = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} não está a ${tol} de ${b}`);

test('Shapley exato: exemplo do livro, eficiência e atributo irrelevante', () => {
  assert.deepEqual(shapleyDeModelo(x => 10 * x[0] + 10 * x[1] + 20 * x[0] * x[1], [1, 1], [0, 0]), [20, 20]);
  const f = (p: boolean[]) => (p[0] ? 5 : 0) + (p[1] ? 3 : 0) + (p[0] && p[2] ? 4 : 0);
  const phi = shapleyExato(f, 3);
  perto(phi.reduce((s, v) => s + v, 0), f([true, true, true]) - f([false, false, false]));       // soma = f(todos) − f(nenhum)
  perto(phi[1], 3); perto(phi[0], 7); perto(phi[2], 2);
  assert.throws(() => shapleyExato(() => 0, 11), /1 a 10/);
});

test('importância por permutação: só o atributo usado pelo modelo importa', () => {
  const rng = (() => { let s = 5; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; })();
  const X = Array.from({ length: 200 }, () => [rng() * 10, rng() * 10]); const y = X.map(l => l[0]);
  const mse = (yy: number[], p: number[]) => -yy.reduce((s, v, i) => s + (v - p[i]) ** 2, 0) / yy.length;
  const r = importanciaPorPermutacao(Xs => Xs.map(l => l[0]), X, y, mse, 5);
  perto(r.base, 0); assert.equal(r.importancias[0].atributo, 0); assert.ok(r.importancias[0].queda > 1); perto(r.importancias[1].queda, 0);
  assert.throws(() => importanciaPorPermutacao(Xs => Xs.map(l => l[0]), [], [], mse), /mesmo tamanho/);
});

test('métricas de justiça por grupo, regra dos 4/5 e teste de duas proporções', () => {
  const rs = [
    ...Array.from({ length: 10 }, (_, i) => ({ grupo: 'A', real: (i < 6 ? 1 : 0) as 0 | 1, previsto: (i < 5 ? 1 : 0) as 0 | 1 })),
    ...Array.from({ length: 10 }, (_, i) => ({ grupo: 'B', real: (i < 6 ? 1 : 0) as 0 | 1, previsto: (i < 3 ? 1 : 0) as 0 | 1 }))
  ];
  const [A, B] = metricasPorGrupo(rs);
  assert.deepEqual([A.taxaSelecao, B.taxaSelecao, A.tpr, B.tpr, A.taxaBase], [0.5, 0.3, 5 / 6, 0.5, 0.6]);
  const c = comparar(A, B); perto(c.razaoImpacto, 0.6); perto(c.diferencaSelecao, -0.2);
  assert.equal(passaQuatroQuintos(c.razaoImpacto), false); assert.equal(passaQuatroQuintos(0.8), true);
  const t = testeDeDuasProporcoes(50, 100, 65, 100); perto(t.z, 2.1457, 1e-3); perto(t.pValor, 0.0319, 5e-4);
  assert.deepEqual(testeDeDuasProporcoes(10, 100, 10, 100), { z: 0, pValor: 1 });
  assert.throws(() => testeDeDuasProporcoes(1, 0, 1, 1), /vazios/);
});

test('reponderação torna grupo e rótulo independentes', () => {
  const rs = [...[1, 1, 1, 0].map(rotulo => ({ grupo: 'A', rotulo: rotulo as 0 | 1 })), ...[1, 0, 0, 0].map(rotulo => ({ grupo: 'B', rotulo: rotulo as 0 | 1 }))];
  const p = pesosDeReponderacao(rs);
  perto(p.get('A|1')!, 2 / 3); perto(p.get('A|0')!, 2); perto(p.get('B|1')!, 2); perto(p.get('B|0')!, 2 / 3);
  const taxa = (g: string) => { let w1 = 0, w = 0; for (const r of rs.filter(x => x.grupo === g)) { const pw = p.get(`${g}|${r.rotulo}`)!; w += pw; if (r.rotulo === 1) w1 += pw; } return w1 / w; };
  perto(taxa('A'), taxa('B'));
  assert.throws(() => pesosDeReponderacao([{ grupo: 'a|b', rotulo: 1 }]), /\|/); assert.throws(() => pesosDeReponderacao([]), /Sem exemplos/);
});

test('calibração (ECE): valor do livro e validações', () => {
  perto(erroDeCalibracao([{ confianca: 0.9, acertou: true }, { confianca: 0.9, acertou: true }, { confianca: 0.9, acertou: false }, { confianca: 0.6, acertou: true }, { confianca: 0.6, acertou: false }], 2), 0.18);
  assert.equal(erroDeCalibracao([{ confianca: 1, acertou: true }, { confianca: 0, acertou: false }]), 0);
  assert.throws(() => erroDeCalibracao([]), /Sem previsões/); assert.throws(() => erroDeCalibracao([{ confianca: 1.2, acertou: true }]), /entre 0 e 1/);
});

test('registro de riscos: pontuação, níveis e risco residual (exemplo do livro)', () => {
  assert.equal(pontuacao(4, 4), 16); assert.throws(() => pontuacao(0, 3), /1 a 5/); assert.throws(() => pontuacao(2.5, 3), /1 a 5/);
  assert.deepEqual([4, 5, 9, 10, 15, 16].map(nivel), ['baixo', 'medio', 'medio', 'alto', 'alto', 'critico']);
  const r = { id: 'R1', descricao: 'injeção de prompt', dono: 'ana', probabilidade: 4, impacto: 4, tratamento: 'tratar' as const,
    controles: [{ descricao: 'filtros', reduzProbabilidade: 1 }, { descricao: 'menor privilégio', reduzProbabilidade: 1, reduzImpacto: 1 }] };
  assert.deepEqual(residual(r), { probabilidade: 2, impacto: 3, pontos: 6, nivel: 'medio' });
  assert.equal(residual({ ...r, controles: [{ descricao: 'x', reduzProbabilidade: 9, reduzImpacto: 9 }] }).pontos, 1);
  assert.deepEqual(ordenarPorResidual([{ ...r, id: 'baixo', controles: [{ descricao: 'x', reduzProbabilidade: 3 }] }, r]).map(x => x.id), ['R1', 'baixo']);
});

test('pseudonimização reversível, sem repetir token para o mesmo valor', () => {
  const { texto, mapa } = pseudonimizar('Meu CPF é 123.456.789-09 e meu e-mail é ana@x.com. Repito: ana@x.com');
  assert.equal(texto, 'Meu CPF é [CPF_2] e meu e-mail é [EMAIL_1]. Repito: [EMAIL_1]'.replace('[CPF_2]', '[CPF_1]').replace(/\[EMAIL_1\]/g, '[EMAIL_2]'));
  assert.equal(restaurar(texto, mapa), 'Meu CPF é 123.456.789-09 e meu e-mail é ana@x.com. Repito: ana@x.com');
  assert.equal(vazou('o cliente ana@x.com pediu', mapa), true); assert.equal(vazou('o cliente [EMAIL_2] pediu', mapa), false);
});

test('custos: tokens, escalonamento, ROI, payback e taxa de equilíbrio', () => {
  const p = { entradaPorMilhao: 3, saidaPorMilhao: 15 };
  perto(custoTokens(p, 1_000_000, 100_000), 4.5); assert.throws(() => custoTokens(p, -1, 0), /negativos/);
  const perfil = { conversas: 1000, tokensEntradaMedio: 2000, tokensSaidaMedio: 500 };
  perto(custoMensalModelo(p, perfil), 6 + 7.5);
  const peq = { entradaPorMilhao: 0.3, saidaPorMilhao: 1.2 };
  perto(custoComTiering(peq, p, perfil, 0.7), 0.7 * (0.6 + 0.6) + 0.3 * 13.5);
  assert.equal(custoComTiering(peq, p, perfil, 0), custoMensalModelo(p, perfil)); assert.throws(() => custoComTiering(peq, p, perfil, 1.5), /entre 0 e 1/);
  const linhas = [{ nome: 'modelo', usdPorMes: 600 }, { nome: 'infra', usdPorMes: 400 }];
  assert.equal(totalMensal(linhas), 1000); assert.equal(participacao(linhas, 'modelo'), 0.6); assert.throws(() => participacao(linhas, 'x'), /não encontrada/);
  assert.equal(retornoSobreInvestimento(150, 100), 0.5); assert.equal(payback(12000, 3000), 4); assert.equal(payback(1, 0), Infinity);
  perto(taxaDeEquilibrio(1000, 500, 4), 0.5); assert.throws(() => taxaDeEquilibrio(1, 0, 1), /positivo/);
});
