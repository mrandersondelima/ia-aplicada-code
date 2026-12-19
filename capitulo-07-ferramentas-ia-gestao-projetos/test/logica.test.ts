// test/logica.test.ts — testes da lógica determinística do capítulo 7 (sem LLM, sem rede).
// Execute: node --import tsx --test test/logica.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { rice, wsjf, ordenarPor, validarRICE } from '../src/priorizacao.js';
import { caminhoCritico, ordemTopologica } from '../src/cronograma.js';
import { capacidadeSprint, velocidadeEsperada } from '../src/capacidade.js';
import { pontuacao, nivel, vme, matriz, riscosVencidos, type RiscoT } from '../src/riscos.js';
import { progressoKR, progressoObjetivo, situacaoKR } from '../src/okr/modelo.js';
import { escoreRobusto, sinalVelocidade, sinalEscopo, sinalEnvelhecimento } from '../src/sinais.js';
import { criarRNG, percentil, triangular } from '../src/aleatorio.js';
import { sprintsAteConcluir, entregaEmSprints } from '../src/previsao-fluxo.js';
import { simularCronograma } from '../src/montecarlo-cronograma.js';
import { resolverPrazo, jaccard, deduplicar } from '../src/reuniao/verificar.js';
import { hhmmss, unirConsecutivas, blocos } from '../src/reuniao/tipos.js';
import { verificarAssinaturaSlack } from '../src/integracoes/assinatura.js';
import { idempotente, RegistroEmMemoria } from '../src/integracoes/idempotencia.js';

test('RICE, WSJF e ordenação estável', () => {
  assert.equal(rice({ id: 'a', titulo: 'x', alcance: 1000, impacto: 2, confianca: 0.8, esforco: 4 }), 400);
  assert.equal(rice({ id: 'a', titulo: 'x', alcance: 1000, impacto: 2, confianca: 0.8, esforco: 0 }), 0);
  assert.equal(wsjf({ id: 'a', titulo: 'x', valor: 8, criticidade: 5, risco: 3, tamanho: 4 }), 4);
  const itens = [{ id: 'b', n: 400 }, { id: 'a', n: 400 }, { id: 'c', n: 900 }];
  assert.deepEqual(ordenarPor(itens, i => i.n).map(x => x.item.id), ['c', 'a', 'b']);
  assert.ok(validarRICE({ id: 'a', titulo: 'x', alcance: 1, impacto: 1, confianca: 0, esforco: 1 }).some(m => m.includes('confiança')));
  assert.ok(validarRICE({ id: 'a', titulo: 'x', alcance: 1, impacto: 20, confianca: 1, esforco: 1 }).some(m => m.includes('impacto')));
  assert.deepEqual(validarRICE({ id: 'a', titulo: 'x', alcance: 1, impacto: 2, confianca: 1, esforco: 1 }), []);
});

test('caminho crítico: durações, folgas e caminho', () => {
  const r = caminhoCritico([
    { id: 'A', nome: 'A', duracao: 3, depende: [] }, { id: 'B', nome: 'B', duracao: 4, depende: ['A'] },
    { id: 'C', nome: 'C', duracao: 2, depende: ['A'] }, { id: 'D', nome: 'D', duracao: 5, depende: ['B', 'C'] },
    { id: 'E', nome: 'E', duracao: 1, depende: ['D'] }
  ]);
  assert.equal(r.duracaoTotal, 13);
  assert.deepEqual(r.caminho, ['A', 'B', 'D', 'E']);
  const c = r.atividades.find(a => a.id === 'C')!;
  assert.equal(c.folga, 2); assert.equal(c.critica, false);
  assert.equal(r.atividades.find(a => a.id === 'D')!.es, 7);
});

test('dependência circular e dependência inexistente são recusadas', () => {
  assert.throws(() => ordemTopologica([{ id: 'A', nome: 'A', duracao: 1, depende: ['B'] }, { id: 'B', nome: 'B', duracao: 1, depende: ['A'] }]), /circular/i);
  assert.throws(() => ordemTopologica([{ id: 'A', nome: 'A', duracao: 1, depende: ['Z'] }]), /não existe/);
});

test('capacidade da sprint e velocidade esperada', () => {
  const c = capacidadeSprint([
    { nome: 'Ana', percentual: 1, ausenciasDias: 1, papel: 'dev' }, { nome: 'Bruno', percentual: 0.5, ausenciasDias: 0, papel: 'dev' }
  ], 10);
  assert.equal(c.disponiveis, 14); assert.equal(c.planejavel, 9.8);
  assert.equal(velocidadeEsperada([20, 30, 25], 80, 100), 20);
});

test('riscos: pontuação, nível, valor esperado, matriz e revisões vencidas', () => {
  assert.equal(pontuacao({ probabilidade: 3, impacto: 4 }), 12);
  assert.deepEqual([4, 5, 10, 15, 25].map(nivel), ['baixo', 'medio', 'alto', 'critico', 'critico']);
  const base = { id: 'R1', descricao: 'Se a API mudar sem aviso, o cliente falha e perdemos vendas.', categoria: 'tecnico', probabilidade: 3, impacto: 4, resposta: 'mitigar',
    mitigacao: 'Contrato versionado', contingencia: '', gatilho: '', dono: 'ana', status: 'aberto', proximaRevisao: '2027-01-10', impactoFinanceiro: 10000 } as RiscoT;
  assert.equal(vme(base), 3000);
  assert.equal(vme({ ...base, impactoFinanceiro: undefined }), null);
  const m = matriz([{ ...base, probabilidade: 5, impacto: 1 }, { ...base, probabilidade: 1, impacto: 5 }, { ...base, status: 'fechado' }]);
  assert.equal(m[0][0], 1); assert.equal(m[4][4], 1); assert.equal(m.flat().reduce((s, v) => s + v, 0), 2);
  assert.equal(riscosVencidos([base, { ...base, id: 'R2', proximaRevisao: '2027-02-01' }], '2027-01-20').length, 1);
});

test('OKR: progresso (metas que sobem e que descem) e situação', () => {
  const kr = (inicial: number, meta: number, atual: number) => ({ id: 'k', texto: 'texto do resultado-chave', inicial, meta, atual, unidade: '', fonteDados: 'painel', confianca: 0.5, tipo: 'aspiracional' as const });
  assert.equal(progressoKR(kr(10, 5, 7.5)), 0.5);
  assert.equal(progressoKR(kr(0, 100, 150)), 1);
  assert.equal(progressoKR(kr(0, 100, -5)), 0);
  assert.equal(progressoObjetivo({ id: 'o', texto: 'objetivo inspirador', ciclo: '2027-T1', dono: 'ana', iniciativas: [], krs: [kr(0, 100, 100), kr(0, 100, 0)] }), 0.5);
  const k = kr(0, 100, 50);
  assert.deepEqual([0.3, 0.5, 0.8, 0.9].map(f => situacaoKR(k, f)), ['adiantado', 'no-ritmo', 'atrasado', 'em-risco']);
});

test('sinais: escore robusto, queda de velocidade, escopo e envelhecimento', () => {
  assert.equal(escoreRobusto([10, 12, 11, 13, 12], 12), 0);
  assert.ok(Math.abs(escoreRobusto([10, 12, 11, 13, 12], 12 - 3 * 1.4826) + 3) < 1e-9);
  assert.equal(sinalVelocidade([10, 12, 11], 1), null);
  assert.equal(sinalVelocidade([10, 12, 11, 13, 12], 5)?.gravidade, 'alerta');
  assert.equal(sinalVelocidade([10, 12, 11, 13, 12], 11), null);
  assert.equal(sinalEscopo(100, 125)?.gravidade, 'alerta');
  assert.equal(sinalEscopo(100, 112)?.gravidade, 'atencao');
  assert.equal(sinalEscopo(100, 105), null);
  const s = sinalEnvelhecimento([{ id: 'T1', titulo: 'a', diasEmAndamento: 8, bloqueado: false }, { id: 'T2', titulo: 'b', diasEmAndamento: 3, bloqueado: false }, { id: 'T3', titulo: 'c', diasEmAndamento: 6, bloqueado: true }], 5);
  assert.deepEqual(s.map(x => [x.id, x.gravidade]), [['envelhecendo-T1', 'atencao'], ['envelhecendo-T3', 'alerta']]);
});

test('gerador pseudoaleatório: valores de referência (Mulberry32), percentil e triangular', () => {
  const r7 = criarRNG(7), r42 = criarRNG(42);
  const arr = (r: () => number) => [r(), r(), r()].map(x => +x.toFixed(10));
  assert.deepEqual(arr(r7), [0.0117047532, 0.0619582576, 0.9769076328]);      // referência calculada em Python, de forma independente
  assert.deepEqual(arr(r42), [0.6011037519, 0.448290559, 0.8524657935]);
  assert.equal(percentil([1, 2, 3, 4], 0.5), 2); assert.equal(percentil([1, 2, 3, 4], 0.85), 4); assert.ok(Number.isNaN(percentil([], 0.5)));
  assert.equal(triangular(criarRNG(1), 5, 5, 5), 5);
  const rng = criarRNG(3); let soma = 0; const N = 20000;
  for (let i = 0; i < N; i++) { const v = triangular(rng, 2, 4, 9); assert.ok(v >= 2 && v <= 9); soma += v; }
  assert.ok(Math.abs(soma / N - 5) < 0.05);                                      // média da triangular = (min+moda+max)/3 = 5
});

test('previsão de fluxo e Monte Carlo de cronograma', () => {
  const p = sprintsAteConcluir([10], 25, 500);
  assert.equal(p.p50, 3); assert.equal(p.p85, 3); assert.deepEqual(p.distribuicao, [{ sprints: 3, probabilidade: 1 }]);
  assert.throws(() => sprintsAteConcluir([], 10), /Histórico/);
  assert.throws(() => sprintsAteConcluir([0, 0], 10), /Histórico/);
  const e = entregaEmSprints([10], 3, 200); assert.deepEqual(e, { p15: 30, p50: 30, p85: 30 });
  const h = [8, 10, 12];
  const q = sprintsAteConcluir(h, 40, 4000);
  assert.ok(q.p50 >= 4 && q.p50 <= 5 && q.p95 >= q.p85 && q.p85 >= q.p50);
  const s = simularCronograma([{ id: 'A', nome: 'A', duracao: 1, depende: [] }], [{ id: 'A', otimista: 2, provavel: 4, pessimista: 6 }], 4000);
  assert.ok(Math.abs(s.media - 4) < 0.1 && s.minimo >= 2 && s.maximo <= 6 && s.indiceCriticidade.A === 1);
  assert.throws(() => simularCronograma([{ id: 'A', nome: 'A', duracao: 1, depende: [] }], []), /Faltam/);
});

test('prazos relativos em português', () => {
  const d = '2027-03-10';                                                          // quarta-feira
  assert.equal(resolverPrazo('hoje', d), '2027-03-10');
  assert.equal(resolverPrazo('Amanhã', d), '2027-03-11');
  assert.equal(resolverPrazo('até sexta', d), '2027-03-12');
  assert.equal(resolverPrazo('quarta', d), '2027-03-17');                          // mesmo dia da semana = próxima semana
  assert.equal(resolverPrazo('dia 15', d), '2027-03-15');
  assert.equal(resolverPrazo('dia 5', d), '2027-04-05');                           // dia já passou neste mês: vale o mês seguinte
  assert.equal(resolverPrazo('5/3', d), '2028-03-05');                             // dia e mês explícitos já passados: ano seguinte
  assert.equal(resolverPrazo('31/02', d), null);
  assert.equal(resolverPrazo('em breve', d), null);
  assert.equal(resolverPrazo(null, d), null);
});

test('transcrições: horário, união de falas, blocos com sobreposição; deduplicação', () => {
  assert.equal(hhmmss(3725), '01:02:05');
  const u = unirConsecutivas([{ inicioSeg: 0, falante: 'Ana', texto: 'oi' }, { inicioSeg: 10, falante: 'Ana', texto: 'tudo bem' }, { inicioSeg: 50, falante: 'Ana', texto: 'ok' }, { inicioSeg: 55, falante: 'Bia', texto: 'sim' }]);
  assert.deepEqual(u.map(f => f.texto), ['oi tudo bem', 'ok', 'sim']);
  assert.deepEqual(blocos(Array.from({ length: 100 }, () => ({ inicioSeg: 0, falante: 'a', texto: 'x' }))), [{ de: 0, ate: 60 }, { de: 55, ate: 100 }]);
  assert.equal(jaccard('enviar relatório mensal financeiro', 'enviar relatório mensal financeiro'), 1);
  assert.ok(jaccard('enviar relatório mensal', 'preparar apresentação trimestral') < 0.1);
  const dd = deduplicar([{ t: 'enviar relatório mensal ao financeiro', fontes: [3] }, { t: 'enviar relatório mensal ao financeiro hoje', fontes: [5] }, { t: 'contratar fornecedor novo', fontes: [9] }], x => x.t);
  assert.equal(dd.length, 2); assert.deepEqual(dd[0].fontes, [3, 5]);
});

test('assinatura do Slack (exemplo publicado na documentação do Slack) e janela de tempo', () => {
  const segredo = '8f742231b10e8888abcd99yyyzzz85a5', ts = '1531420618';
  const corpo = 'token=xyzz0WbapA4vBCDEFasx0q6G&team_id=T1DC2JH3J&team_domain=testteamnow&channel_id=G8PSS9T3V&channel_name=foobar&user_id=U2CERLKJA&user_name=roadrunner&command=%2Fwebhook-collect&text=&response_url=https%3A%2F%2Fhooks.slack.com%2Fcommands%2FT1DC2JH3J%2F397700885554%2F96rGlfmibIGlgcZRskXaIFfN&trigger_id=398738663015.47445629121.803a0bc887a14d10d2c447fce8b6703c';
  const sig = 'v0=a2114d57b48eac39b9ad189dd8316235a7b4a8d21a10bd27519666489c69b503';
  assert.equal(verificarAssinaturaSlack(segredo, corpo, sig, ts, 1531420618 + 10), true);
  assert.equal(verificarAssinaturaSlack(segredo, corpo + 'x', sig, ts, 1531420618 + 10), false);
  assert.equal(verificarAssinaturaSlack(segredo, corpo, sig, ts, 1531420618 + 3600), false);     // antigo demais
  assert.equal(verificarAssinaturaSlack(segredo, corpo, undefined, ts), false);
  assert.equal(createHmac('sha256', segredo).update(`v0:${ts}:${corpo}`).digest('hex'), sig.slice(3));
});

test('idempotência: a mesma chave nunca cria duas tarefas', async () => {
  let criadas = 0;
  const q = { nome: 'falso', async criarTarefa() { criadas++; return { id: 'X-' + criadas, url: 'u' + criadas }; }, async comentar() {}, async mudarStatus() {} } as any;
  const idem = idempotente(q, new RegistroEmMemoria());
  const t = { titulo: 't', descricao: 'd', chaveIdempotencia: 'k1' } as any;
  const a = await idem.criarTarefa(t), b = await idem.criarTarefa(t);
  assert.equal(criadas, 1); assert.equal(a.jaExistia, false); assert.equal(b.jaExistia, true); assert.equal(b.id, a.id);
});
