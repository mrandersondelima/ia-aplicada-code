// packages/api/test/api.test.ts (trecho)
import { describe, it, expect } from 'vitest';
import { criarApp } from '../src/app.js';
import { ChavesEmMemoria, LimitadorDeTaxa, UsoEmMemoria } from '../src/seguranca.js';
import { ArmazemEmMemoria, EmbeddingFalso, ModeloFalso } from '@baseviva/core';

function montar(opts: { capacidade?: number; limite?: number } = {}) {
  const chaves = new ChavesEmMemoria();
  chaves.registrar('bv_chaveA', 'A'); chaves.registrar('bv_chaveB', 'B');
  const app = criarApp({
    armazem: new ArmazemEmMemoria(), embedder: new EmbeddingFalso(),
    modelo: new ModeloFalso(() => 'Dois dias [1].'),
    precos: { entradaPorMilhao: 0.5, saidaPorMilhao: 2 },
    chaves, limitador: new LimitadorDeTaxa(opts.capacidade ?? 100, 100), uso: new UsoEmMemoria(), limitePerguntasMes: opts.limite ?? 1000
  });
  return app;
}

describe('API', () => {
  it('recusa sem chave (401) e com chave inválida (401)', async () => {
    const app = montar();
    expect((await app.inject({ method: 'GET', url: '/v1/documents' })).statusCode).toBe(401);
    expect((await app.inject({ method: 'GET', url: '/v1/documents', headers: { 'x-api-key': 'x' } })).statusCode).toBe(401);
  });

  it('cria documento (201) e detecta duplicata (200)', async () => {
    const app = montar();
    const h = { 'x-api-key': 'bv_chaveA' };
    const payload = { titulo: 'Manual', texto: 'As férias são de trinta dias por ano.' };
    expect((await app.inject({ method: 'POST', url: '/v1/documents', headers: h, payload })).statusCode).toBe(201);
    expect((await app.inject({ method: 'POST', url: '/v1/documents', headers: h, payload })).statusCode).toBe(200);
  });

  it('isola inquilinos: B não vê nem apaga o documento de A', async () => {
    const app = montar();
    const criado = await app.inject({ method: 'POST', url: '/v1/documents', headers: { 'x-api-key': 'bv_chaveA' }, payload: { titulo: 'M', texto: 'texto sobre férias' } });
    const id = criado.json().id;
    const lista = await app.inject({ method: 'GET', url: '/v1/documents', headers: { 'x-api-key': 'bv_chaveB' } });
    expect(lista.json().documentos).toHaveLength(0);
    expect((await app.inject({ method: 'DELETE', url: `/v1/documents/${id}`, headers: { 'x-api-key': 'bv_chaveB' } })).statusCode).toBe(404);
  });
});
