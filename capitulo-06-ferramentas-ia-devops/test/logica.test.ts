// test/logica.test.ts — lógica determinística do capítulo 6 (política, comandos, triagem, log de CI, assinatura do Slack, validação de manifestos).
// Execute: node --import tsx --test test/logica.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { interpretarLiteral } from '../src/comandos.js';
import { decidir } from '../src/politica.js';
import { pontuar, priorizar } from '../src/triagem.js';
import { resumirLog } from '../src/falha-ci.js';
import { assinaturaValida } from '../src/slack-assinatura.js';
import { validarManifesto } from '../src/validar.js';

test('comando literal: valida e rejeita entradas inválidas', () => {
  assert.deepEqual(interpretarLiteral('scale api 5 staging'), { acao: 'scale', app: 'api', replicas: 5, ambiente: 'staging' });
  assert.deepEqual(interpretarLiteral('deploy web v1.2.3 dev'), { acao: 'deploy', app: 'web', versao: 'v1.2.3', ambiente: 'dev' });
  assert.equal(interpretarLiteral('investigar api prod por que está lenta').acao, 'investigar');
  for (const ruim of ['scale api 99 dev', 'scale API 2 dev', 'scale api 2 qa', 'apagar tudo', 'deploy api v1;rm prod']) assert.throws(() => interpretarLiteral(ruim), `deveria rejeitar: ${ruim}`);
});

test('política: papéis, janela de produção e aprovadores', () => {
  const horaUtil = new Date('2027-03-02T15:00:00Z'), noite = new Date('2027-03-02T23:00:00Z');
  const c = (acao: any, ambiente: any, extra: any = {}) => ({ acao, app: 'api', ambiente, versao: 'v1', replicas: 2, pergunta: '', ...extra });
  assert.equal(decidir('viewer', c('deploy', 'dev'), horaUtil).tipo, 'negado');
  assert.equal(decidir('viewer', c('investigar', 'prod'), noite).tipo, 'direto');
  assert.equal(decidir('dev', c('deploy', 'prod'), horaUtil).tipo, 'negado');
  assert.deepEqual(decidir('dev', c('deploy', 'dev'), horaUtil), { tipo: 'direto' });
  assert.deepEqual(decidir('dev', c('deploy', 'staging'), horaUtil), { tipo: 'aprovacao', aprovadores: ['dev', 'sre'], expiraEmMin: 30 });
  assert.deepEqual(decidir('sre', c('deploy', 'prod'), horaUtil), { tipo: 'aprovacao', aprovadores: ['sre'], expiraEmMin: 15 });
  assert.equal(decidir('sre', c('deploy', 'prod'), noite).tipo, 'negado');
  assert.equal(decidir('sre', c('scale', 'prod', { replicas: 0 }), horaUtil).tipo, 'negado');
});

test('triagem: pontuação determinística e deduplicação', () => {
  const a = { ferramenta: 'trivy', id: 'CVE-1', severidade: 'CRITICAL', recurso: 'x@1', titulo: 't', correcao: '2.0' } as const;
  const ctx = { nome: 's', exposto: true, dadosSensiveis: true, ambiente: 'prod' } as const;
  assert.equal(pontuar(a, ctx, new Set(['CVE-1']), new Map([['CVE-1', 0.5]])), 40 + 40 + 15 + 15 + 10 + 5);
  assert.equal(pontuar({ ...a, severidade: 'LOW', correcao: undefined }, { ...ctx, exposto: false, dadosSensiveis: false, ambiente: 'dev' }, new Set(), new Map()), 2 - 15);
  const r = priorizar([{ ...a, id: 'CVE-2', severidade: 'LOW' }, a, a], ctx, new Set(), new Map());
  assert.deepEqual(r.map(x => x.a.id), ['CVE-1', 'CVE-2']);
});

test('resumo de log de CI: remove cores, centra no primeiro erro, limita o tamanho', () => {
  const log = [...Array.from({ length: 30 }, (_, i) => `passo ${i}`), '\x1b[31mnpm ERR! code E404\x1b[0m', ...Array.from({ length: 100 }, (_, i) => `depois ${i}`)].join('\n');
  const r = resumirLog(log, 2, 10).split('\n');
  assert.equal(r.length, 10); assert.equal(r[2], 'npm ERR! code E404'); assert.ok(!r.join('').includes('\x1b'));
  assert.equal(resumirLog('a\nb\nc', 2, 2), 'b\nc');                          // sem padrão de erro: últimas linhas
});

test('assinatura do Slack: valor de referência da documentação, janela de 5 min e adulteração', () => {
  const segredo = '8f742231b10e8888abcd99yyyzzz85a5', ts = '1531420618';
  const corpo = 'token=xyzz0WbapA4vBCDEFasx0q6G&team_id=T1DC2JH3J&team_domain=testteamnow&channel_id=G8PSS9T3V&channel_name=foobar&user_id=U2CERLKJA&user_name=roadrunner&command=%2Fwebhook-collect&text=&response_url=https%3A%2F%2Fhooks.slack.com%2Fcommands%2FT1DC2JH3J%2F397700885554%2F96rGlfmibIGlgcZRskXaIFfN&trigger_id=398738663015.47445629121.803a0bc887a14d10d2c447fce8b6703c';
  const ref = 'v0=a2114d57b48eac39b9ad189dd8316235a7b4a8d21a10bd27519666489c69b503';
  const agora = 1531420618 * 1000 + 60_000;
  assert.equal(assinaturaValida(segredo, corpo, ts, ref, agora), true);
  assert.equal(assinaturaValida(segredo, corpo + 'x', ts, ref, agora), false);
  assert.equal(assinaturaValida('outro', corpo, ts, ref, agora), false);
  assert.equal(assinaturaValida(segredo, corpo, ts, ref, agora + 6 * 60_000), false);   // replay fora da janela
  assert.equal(assinaturaValida(segredo, corpo, 'abc', ref, agora), false);
  const outro = 'v0=' + createHmac('sha256', segredo).update(`v0:${ts}:${corpo}`).digest('hex');
  assert.equal(outro, ref);
});

test('validação de manifesto: sintaxe e regras locais (sem cluster)', async () => {
  const quebrado = await validarManifesto('a: [1, 2');
  assert.equal(quebrado[0].ok, false); assert.equal(quebrado[0].etapa, 'sintaxe');
  const ruim = await validarManifesto('kind: Pod\nspec:\n  containers:\n  - image: nginx:latest\n    securityContext: { privileged: true }\n');
  assert.deepEqual(ruim.map(x => [x.etapa, x.ok]), [['sintaxe', true], ['regras-locais', false]]);
  assert.ok(ruim[1].detalhe.includes('privileged'));
});

import { classificarPod } from '../src/diagnostico-pod.js';

test('diagnóstico de pod: casos típicos (equivalem aos "golden" do livro)', () => {
  const pod = (status: any) => ({ status });
  const oom = classificarPod(pod({ phase: 'Running', containerStatuses: [{ name: 'app', restartCount: 5, state: { waiting: { reason: 'CrashLoopBackOff' } }, lastState: { terminated: { reason: 'OOMKilled', exitCode: 137 } } }] }));
  assert.ok(oom.some(x => x.causa.includes('OOMKilled')));
  const img = classificarPod(pod({ phase: 'Pending', containerStatuses: [{ name: 'app', image: 'x:9', state: { waiting: { reason: 'ImagePullBackOff', message: 'manifest unknown' } } }] }));
  assert.ok(img.some(x => x.causa === 'Imagem ou tag inexistente'));
  const auth = classificarPod(pod({ containerStatuses: [{ name: 'app', image: 'x', state: { waiting: { reason: 'ErrImagePull', message: 'unauthorized' } } }] }));
  assert.ok(auth[0].causa.includes('autenticação'));
  const pend = classificarPod(pod({ phase: 'Pending', conditions: [{ type: 'PodScheduled', status: 'False', reason: 'Unschedulable', message: '0/3 nodes: Insufficient memory' }] }));
  assert.equal(pend[0].causa, 'Não agendado (Pending)'); assert.ok(pend[0].proximosPassos[0].includes('requests'));
  const cfg = classificarPod(pod({ containerStatuses: [{ name: 'app', state: { waiting: { reason: 'CreateContainerConfigError', message: 'secret "db" not found' } } }] }));
  assert.ok(cfg[0].causa.includes('ConfigMap/Secret'));
});
