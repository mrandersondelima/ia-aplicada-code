// test/numeros.test.ts — conferência dos números e da estatística do capítulo 9 (sem rede, sem GPU).
// Execute: node --import tsx --test test/numeros.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { treinar } from '../src/fundamentos/gradiente.js';
import { tokensDeTreino, custoDeTreinoUSD, passos } from '../src/fundamentos/custo-treino.js';
import { estimarMemoriaGB, parametrosLoRA } from '../src/lora/memoria.js';
import { quantizarAbsmax } from '../src/lora/quantizacao.js';
import { wilson, bootstrapPareado, mcnemarExato, discordancias, tamanhoPorGrupo } from '../src/avaliacao/estatistica.js';
import { matrizDeConfusao, metricasPorClasse, resumo, f1DeTokens, avaliarExtracao, INVALIDO } from '../src/avaliacao/metricas.js';
import { decidirPromocao } from '../src/avaliacao/gate.js';
import { psi, classificarPSI } from '../src/operacao/deriva.js';
import { deveRetreinar } from '../src/operacao/retreino.js';
import { volumeDePontoDeEquilibrio, custoPorMilHospedado } from '../src/operacao/hospedagem.js';
import { analiseDeRetorno } from '../src/decisao/retorno.js';
import { kappaDeCohen } from '../src/dados/kappa.js';
import { cpfValido, luhnValido, mascararPII } from '../src/dados/pii.js';
import { particaoDoGrupo, dividir } from '../src/dados/divisao.js';

const perto = (a: number, b: number, tol = 1e-3) => assert.ok(Math.abs(a - b) <= tol, `${a} não está a ${tol} de ${b}`);

test('descida do gradiente: w = 0, 1, 1.5, 1.75 e perda 10, 2.5, 0.625 (valores do livro)', () => {
  const h = treinar([{ x: 1, y: 2 }, { x: 2, y: 4 }], 0.1, 5);
  assert.deepEqual(h.slice(0, 4).map(p => p.w), [0, 1, 1.5, 1.75]);
  assert.deepEqual(h.slice(0, 3).map(p => p.perda), [10, 2.5, 0.625]);
  assert.ok(h[5].perda < h[4].perda);
});

test('custo de treino, passos e memória', () => {
  assert.equal(custoDeTreinoUSD(tokensDeTreino(Array(1000).fill(500), 3), 8), 12);
  assert.equal(passos(1000, 8, 3), 375);
  assert.equal(parametrosLoRA(4096, 4096, 8), 65536);
  assert.equal(estimarMemoriaGB(7e9, 'completo').totalGB, 112);
  perto(estimarMemoriaGB(7e9, 'lora_fp16', 4_194_304).totalGB, 14.067, 0.01);
  perto(estimarMemoriaGB(7e9, 'qlora_4bit', 4_194_304).totalGB, 3.567, 0.01);
});

test('quantização absmax em 4 bits (exemplo do livro)', () => {
  const r = quantizarAbsmax([0.1, -0.5, 0.25, 0.9], 4);
  assert.deepEqual(r.q, [1, -4, 2, 7]); perto(r.escala, 7.778, 0.001); perto(r.erroMax, 0.0286, 0.0005);
  assert.deepEqual(quantizarAbsmax([0, 0], 8).q, [0, 0]);
  assert.ok(quantizarAbsmax([0.31, -0.77, 0.52], 8).erroMax < quantizarAbsmax([0.31, -0.77, 0.52], 4).erroMax);
});

test('estatística: Wilson, McNemar exato, bootstrap pareado, tamanho de amostra', () => {
  const [lo, hi] = wilson(8, 10); perto(lo, 0.4902, 0.001); perto(hi, 0.9433, 0.001);     // valores clássicos do intervalo de Wilson para 8/10
  assert.deepEqual(wilson(0, 0), [0, 1]);
  perto(mcnemarExato(2, 10), 79 / 4096 * 2, 1e-9);
  assert.equal(mcnemarExato(5, 5), 1); assert.equal(mcnemarExato(0, 0), 1);
  assert.deepEqual(discordancias([1, 1, 0, 0, 1], [0, 1, 1, 1, 1]), { b: 1, c: 2 });
  assert.equal(tamanhoPorGrupo(0.10, 0.15), 683);
  assert.throws(() => tamanhoPorGrupo(0.1, 0.1), /iguais/);
  const b = bootstrapPareado([0, 0, 0, 0], [1, 1, 1, 1], 500); assert.equal(b.diferenca, 1); assert.deepEqual(b.ic95, [1, 1]);
  const c = bootstrapPareado([1, 0, 1, 0, 1, 0, 1, 0], [1, 1, 1, 0, 1, 1, 1, 1], 2000); assert.ok(c.ic95[0] <= c.diferenca && c.diferenca <= c.ic95[1]);
  assert.throws(() => bootstrapPareado([1], [1, 0]), /mesmo tamanho/);
});

test('matriz de confusão, F1 por classe e resumo', () => {
  const mc = matrizDeConfusao(['a', 'a', 'b', 'b'], ['a', 'b', 'b', 'x'], ['a', 'b']);
  assert.deepEqual(mc.m, [[1, 1, 0], [0, 1, 1]]); assert.equal(mc.colunas.at(-1), INVALIDO);
  const ms = metricasPorClasse(mc);
  perto(ms[0].f1, 2 / 3, 1e-9); assert.equal(ms[1].f1, 0.5);
  const r = resumo(ms); assert.equal(r.acuracia, 0.5); perto(r.f1Macro, 7 / 12, 1e-9);
  assert.throws(() => matrizDeConfusao(['z'], ['a'], ['a']), /desconhecida/);
});

test('F1 de tokens e avaliação de extração (saída inválida conta como erro total)', () => {
  perto(f1DeTokens('o pedido de reembolso', 'pedido reembolso urgente'), 4 / 7, 1e-9);
  assert.equal(f1DeTokens('', ''), 1); assert.equal(f1DeTokens('a', 'b'), 0);
  assert.equal(f1DeTokens('Reembolso!', 'reembolso'), 1);
  const esp = { tipo: 'reembolso', pedido: 'devolver o valor', urgencia: 'alta' };
  assert.equal(avaliarExtracao(esp, '{"tipo":"reembolso","pedido":"Devolver o valor","urgencia":"alta"}').exato, true);
  assert.equal(avaliarExtracao(esp, 'não é json').valido, false);
  assert.equal(avaliarExtracao(esp, '{"tipo":"reembolso"}').previstoTipo, INVALIDO);
  assert.equal(avaliarExtracao(esp, '{"tipo":"troca","pedido":"x","urgencia":"alta"}').tipoOk, false);
});

test('gate de promoção: aprova só quando todos os critérios passam', () => {
  const base = { exato: 0.70, jsonValido: 0.95, gerais: 0.80, p95Ms: 900, custoPorMilUSD: 5 };
  const crit = { ganhoMinimo: 0.03, jsonValidoMin: 0.98, quedaGeraisMax: 0.03, p95MaxMs: 800, custoMaxPorMilUSD: 3 };
  assert.deepEqual(decidirPromocao(base, { exato: 0.78, jsonValido: 0.99, gerais: 0.79, p95Ms: 600, custoPorMilUSD: 1 }, [0.03, 0.13], crit), { aprovado: true, motivos: [] });
  const ruim = decidirPromocao(base, { exato: 0.71, jsonValido: 0.9, gerais: 0.7, p95Ms: 1000, custoPorMilUSD: 9 }, [-0.02, 0.04], crit);
  assert.equal(ruim.aprovado, false); assert.equal(ruim.motivos.length, 6);
});

test('deriva (PSI) e política de retreino', () => {
  perto(psi([50, 30, 20], [40, 30, 30]), 0.0629, 0.0001);
  assert.equal(psi([1, 1], [1, 1]), 0);
  assert.deepEqual([0.05, 0.1, 0.25, 0.3].map(classificarPSI), ['estavel', 'moderada', 'moderada', 'grande']);
  assert.throws(() => psi([1], [1, 2]), /tamanhos/); assert.throws(() => psi([0, 0], [1, 1]), /massa/);
  assert.equal(deveRetreinar({ psi: 0.1, quedaAcerto: 0.01, correcoesNovas: 10, diasDesdeTreino: 20 }).retreinar, false);
  assert.equal(deveRetreinar({ psi: 0.3, quedaAcerto: 0.05, correcoesNovas: 300, diasDesdeTreino: 180 }).motivos.length, 4);
});

test('hospedagem e retorno do investimento (valores dos comentários do livro)', () => {
  assert.equal(volumeDePontoDeEquilibrio(730, 6.1), 119_673); perto(custoPorMilHospedado(730, 400_000), 1.825, 1e-9);
  assert.equal(custoPorMilHospedado(730, 0), Infinity); assert.throws(() => volumeDePontoDeEquilibrio(1, 0), /positivo/);
  const r = analiseDeRetorno({ tokensEntrada: 2000, tokensSaida: 80, entradaUSDporM: 3, saidaUSDporM: 15 }, { tokensEntrada: 250, tokensSaida: 80, entradaUSDporM: 0.3, saidaUSDporM: 1.2 }, 1_000_000, 6050);
  perto(r.economiaMensalUSD, 7029, 0.01); perto(r.mesesParaRetorno, 0.86, 0.005); perto(r.volumeParaRetornoEm12Meses, 71_726, 1);
});

test('kappa de Cohen, validadores brasileiros e mascaramento de PII', () => {
  assert.equal(kappaDeCohen(['s', 's', 'n', 'n'], ['s', 'n', 'n', 'n']), 0.5);
  assert.equal(kappaDeCohen(['a', 'a'], ['a', 'a']), 1);
  assert.equal(cpfValido('529.982.247-25'), true); assert.equal(cpfValido('529.982.247-24'), false); assert.equal(cpfValido('111.111.111-11'), false);
  assert.equal(luhnValido('4539 1488 0343 6467'), true); assert.equal(luhnValido('4539148803436468'), false);
  const m = mascararPII('cpf 529.982.247-25, cartão 4539 1488 0343 6467, e-mail ana@loja.com, tel (85) 98765-4321, pedido 123.456.789-00');
  assert.deepEqual(m.contagem, { cpf: 1, cartao: 1, email: 1, telefone: 1 });
  assert.ok(m.texto.includes('<CPF>') && m.texto.includes('<EMAIL>') && m.texto.includes('123.456.789-00'));   // CPF inválido não é mascarado
});

test('divisão por grupo é determinística e sem vazamento entre partições', () => {
  assert.equal(particaoDoGrupo('cliente-1'), particaoDoGrupo('cliente-1'));
  const itens = Array.from({ length: 3000 }, (_, i) => ({ id: i, cliente: `c${i % 500}` }));
  const d = dividir(itens, x => x.cliente);
  assert.equal(d.treino.length + d.validacao.length + d.teste.length, 3000);
  const doGrupo = (p: typeof d.treino) => new Set(p.map(x => x.cliente));
  for (const c of doGrupo(d.teste)) assert.ok(!doGrupo(d.treino).has(c) && !doGrupo(d.validacao).has(c));
  const f = d.treino.length / 3000; assert.ok(f > 0.72 && f < 0.88, `treino = ${f}`);
});
