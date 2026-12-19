// test/nucleo.test.ts — testes da lógica determinística do capítulo 8 (sem LLM, sem rede).
// Execute: node --import tsx --test test/nucleo.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comTimeout, comRetry, Disjuntor, emLote } from '../src/kit/resiliencia.js';
import { cosseno, normalizar, tokenizar, embedderFalso } from '../src/rag/embeddings.js';
import { IndiceBM25, rrf } from '../src/rag/hibrido.js';
import { recallAtK, reciprocoRank, avaliarRecuperacao } from '../src/rag/avaliacao.js';
import { custoMensal, pontoDeEquilibrio } from '../src/padroes/decisao.js';
import { consumoDoOrcamento, burnRate, alertar } from '../src/plataforma/slo.js';

test('timeout cancela e propaga o sinal', async () => {
  assert.equal(await comTimeout(async () => 'ok', 50), 'ok');
  let sinal: AbortSignal | undefined;
  await assert.rejects(comTimeout(async s => { sinal = s; await new Promise(r => setTimeout(r, 200)); return 1; }, 20), /timeout/);
  assert.equal(sinal?.aborted, true);
});

test('retry com espera exponencial e jitter determinístico', async () => {
  const esperas: number[] = []; let n = 0;
  const r = await comRetry(async () => { if (++n < 3) throw new Error('falhou'); return 'ok'; }, { baseMs: 100, aleatorio: () => 0, dormir: async ms => { esperas.push(ms); } });
  assert.equal(r, 'ok'); assert.deepEqual(esperas, [50, 100]);
  let m = 0; await assert.rejects(comRetry(async () => { m++; throw new Error('fatal'); }, { deveTentar: () => false }), /fatal/); assert.equal(m, 1);
  let k = 0; await assert.rejects(comRetry(async () => { k++; throw new Error('sempre'); }, { tentativas: 4, dormir: async () => {} }), /sempre/); assert.equal(k, 4);
});

test('disjuntor: fecha → abre → meio-aberto → fecha', async () => {
  let t = 0; const d = new Disjuntor(2, 1000, () => t);
  const falha = () => d.chamar(async () => { throw new Error('x'); });
  await assert.rejects(falha(), /x/); assert.equal(d.situacao, 'fechado');
  await assert.rejects(falha(), /x/); assert.equal(d.situacao, 'aberto');
  await assert.rejects(d.chamar(async () => 'ok'), /disjuntor aberto/);
  t = 1500; assert.equal(await d.chamar(async () => 'ok'), 'ok'); assert.equal(d.situacao, 'fechado');
  await assert.rejects(falha(), /x/); await assert.rejects(falha(), /x/); t = 3000;
  await assert.rejects(falha(), /x/); assert.equal(d.situacao, 'aberto');            // falha em meio-aberto reabre na hora
});

test('emLote respeita a concorrência e preserva a ordem', async () => {
  let ativos = 0, pico = 0;
  const r = await emLote([5, 1, 4, 2, 3], 2, async x => { ativos++; pico = Math.max(pico, ativos); await new Promise(r => setTimeout(r, x * 3)); ativos--; return x * 10; });
  assert.deepEqual(r, [50, 10, 40, 20, 30]); assert.equal(pico, 2);
});

test('vetores e embedder de teste', async () => {
  assert.equal(cosseno([1, 0], [0, 1]), 0); assert.ok(Math.abs(cosseno([1, 2], [2, 4]) - 1) < 1e-12); assert.equal(cosseno([0, 0], [1, 1]), 0);
  assert.deepEqual(normalizar([3, 4]), [0.6, 0.8]);
  assert.deepEqual(tokenizar('Olá, Mundo! A 2 café'), ['ola', 'mundo', 'cafe']);
  const e = embedderFalso(64); const [a, b, c] = await e.embed(['cartão de crédito', 'cartão de crédito', 'pix instantâneo']);
  assert.deepEqual(a, b); assert.ok(cosseno(a, b) > 0.999 && cosseno(a, c) < 0.5);
  assert.ok(Math.abs(Math.hypot(...a) - 1) < 1e-9);
});

test('BM25 e fusão por rank (RRF)', () => {
  const ch = (id: string, texto: string) => ({ id, docId: id, texto, ordem: 0, meta: {} }) as any;
  const bm = new IndiceBM25(); bm.adicionar([ch('d1', 'fatura cartao credito'), ch('d2', 'pix instantaneo pagamento'), ch('d3', 'cartao debito saldo')]);
  assert.deepEqual(bm.buscar('cartao').map(r => r.chunk.id).sort(), ['d1', 'd3']);
  assert.deepEqual(bm.buscar('pix').map(r => r.chunk.id), ['d2']);
  assert.deepEqual(bm.buscar('inexistente'), []);
  assert.deepEqual(bm.buscar('cartao', 4, c => c.id === 'd3').map(r => r.chunk.id), ['d3']);
  const R = (id: string) => ({ chunk: { id } as any, pontuacao: 0 });
  const f = rrf([[R('A'), R('B')], [R('B'), R('C')]], 3);
  assert.deepEqual(f.map(x => x.chunk.id), ['B', 'A', 'C']);
  assert.ok(Math.abs(f[0].pontuacao - (1 / 62 + 1 / 61)) < 1e-12);
});

test('métricas de recuperação: recall@k, MRR', async () => {
  assert.equal(recallAtK(['a', 'b', 'c'], ['a', 'c'], 2), 0.5);
  assert.equal(recallAtK([], [], 3), 0);
  assert.equal(reciprocoRank(['x', 'a'], ['a']), 0.5); assert.equal(reciprocoRank(['x'], ['a']), 0);
  const r = await avaliarRecuperacao([{ pergunta: 'p1', relevantes: ['a'] }, { pergunta: 'p2', relevantes: ['z'] }], async q => q === 'p1' ? ['a', 'b'] : ['b', 'c'], 2);
  assert.deepEqual(r, { recallAtK: 0.5, mrr: 0.5, falhas: ['p2'] });
});

test('custo mensal e ponto de equilíbrio entre alternativas', () => {
  const a = { nome: 'grande', custoPorRequisicaoUSD: 0.01, custoFixoMensalUSD: 2000, taxaErro: 0.02, custoPorErroUSD: 1, latenciaP95Ms: 900 };
  const b = { nome: 'pequeno', custoPorRequisicaoUSD: 0.002, custoFixoMensalUSD: 300, taxaErro: 0.08, custoPorErroUSD: 1, latenciaP95Ms: 300 };
  assert.deepEqual(custoMensal({ ...a, custoPorRequisicaoUSD: 0.01, custoFixoMensalUSD: 500, taxaErro: 0.05, custoPorErroUSD: 2 }, 10000), { operacao: 100, fixo: 500, erros: 1000, total: 1600 });
  const n = pontoDeEquilibrio(a, b)!; assert.equal(n, 32693);
  assert.ok(custoMensal(a, n).total < custoMensal(b, n).total && custoMensal(a, n - 1).total >= custoMensal(b, n - 1).total);
  assert.equal(pontoDeEquilibrio(a, { ...a }), null);
  assert.equal(pontoDeEquilibrio(b, a), null);                                        // o de menor custo variável e menor fixo nunca é superado
});

test('SLO: orçamento de erro e burn rate', () => {
  assert.ok(Math.abs(consumoDoOrcamento({ total: 1000, ruins: 5 }, 0.99) - 0.5) < 1e-9);
  assert.equal(consumoDoOrcamento({ total: 0, ruins: 0 }, 0.99), 0);
  assert.throws(() => consumoDoOrcamento({ total: 1, ruins: 0 }, 1), /SLO/);
  assert.ok(Math.abs(burnRate({ total: 100, ruins: 2 }, 0.99) - 2) < 1e-9);
  assert.equal(alertar({ total: 100, ruins: 3 }, { total: 1000, ruins: 30 }, 0.99, 2), true);
  assert.equal(alertar({ total: 100, ruins: 3 }, { total: 1000, ruins: 10 }, 0.99, 2), false);
});
