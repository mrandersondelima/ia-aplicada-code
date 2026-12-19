// packages/core/src/config.test.ts
import { describe, it, expect } from 'vitest';
import { carregarConfig } from './config.js';

describe('carregarConfig', () => {
  it('aplica valores padrão', () => {
    const c = carregarConfig({});
    expect(c.PORT).toBe(3000);
    expect(c.LOG_LEVEL).toBe('info');
  });
  it('converte a porta de texto para número', () => {
    expect(carregarConfig({ PORT: '8080' }).PORT).toBe(8080);
  });
  it('rejeita porta inválida sem vazar valores', () => {
    expect(() => carregarConfig({ PORT: '99999' })).toThrow(/PORT/);
  });
});
