// tests/ia.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.mjs';
import { criarServicoIA } from '../src/servicos/ia.mjs';
import { assinar } from '../src/auth.mjs';

const tickets = {
  async buscar(id) {
    return { 1: { id: 1, donoId: 'u1', assunto: 'Quero cancelar', corpo: 'Péssimo serviço!' } }[id];
  },
};

const llmFalso = {
  chamadas: [],
  async json(args) {
    this.chamadas.push(args);
    return { categoria: 'cancelamento', urgencia: 2, sentimento: 'negativo', resposta_sugerida: 'Sentimos muito...' };
  },
};

async function subir() {
  const app = createApp({ servicoIA: criarServicoIA({ llm: llmFalso, tickets }) });
  const server = app.listen(0);
  return { server, base: `http://localhost:${server.address().port}` };
}

test('sem token => 401', async () => {
  const { server, base } = await subir();
  const r = await fetch(`${base}/v1/tickets/1/analise`, { method: 'POST' });
  assert.equal(r.status, 401);
  server.close();
});

test('dono analisa o próprio ticket; regra de negócio eleva urgência', async () => {
  const { server, base } = await subir();
  const token = assinar({ id: 'u1', papel: 'cliente' });
  const r = await fetch(`${base}/v1/tickets/1/analise`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  assert.equal(r.status, 200);
  const corpo = await r.json();
  assert.equal(corpo.urgencia, 4);                     // 2 foi elevado para 4 pela regra em código
  assert.equal(corpo.meta.prompt, 'analisar-ticket@v1');
  server.close();
});

test('outro usuário não acessa => 403 e o LLM nem é chamado', async () => {
  const { server, base } = await subir();
  llmFalso.chamadas.length = 0;
  const token = assinar({ id: 'u2', papel: 'cliente' });
  const r = await fetch(`${base}/v1/tickets/1/analise`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  assert.equal(r.status, 403);
  assert.equal(llmFalso.chamadas.length, 0);
  server.close();
});
