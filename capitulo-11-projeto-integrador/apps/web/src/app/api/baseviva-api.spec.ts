// apps/web/src/app/api/baseviva-api.spec.ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BaseVivaApi, mensagemDeErro } from './baseviva-api';
import { HttpErrorResponse } from '@angular/common/http';

describe('BaseVivaApi', () => {
  let api: BaseVivaApi; let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(BaseVivaApi); http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify()); // falha se sobrar requisição não esperada

  it('envia a pergunta por POST em /api/v1/ask', () => {
    api.perguntar('Quantos dias de férias?', 3).subscribe();
    const req = http.expectOne('/api/v1/ask');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ pergunta: 'Quantos dias de férias?', k: 3 });
    req.flush({ resposta: 'ok', abstencao: false, citacoes: [], uso: { tokensEntrada: 1, tokensSaida: 1 }, custoUsd: 0 });
  });

  it('traduz erros em mensagens legíveis', () => {
    const e429 = new HttpErrorResponse({ status: 429, error: { tipo: 'limite_do_plano' } });
    expect(mensagemDeErro(e429)).toContain('limite mensal');
    expect(mensagemDeErro(new HttpErrorResponse({ status: 401 }))).toContain('Sessão');
    expect(mensagemDeErro(new HttpErrorResponse({ status: 0 }))).toContain('Sem conexão');
    expect(mensagemDeErro(new Error('segredo interno'))).toBe('Erro inesperado.');
  });
});
