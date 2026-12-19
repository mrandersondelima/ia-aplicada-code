// src/components/cartao-produto/cartao-produto.test.ts
// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import './cartao-produto.js';

const montar = (attrs: Record<string, string>) => {
  const el = document.createElement('cartao-produto');
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  document.body.appendChild(el);
  return el;
};

describe('cartao-produto', () => {
  it('mostra nome e preço formatado', () => {
    const el = montar({ nome: 'Café', preco: '12.5', estoque: '3' });
    expect(el.querySelector('h3')?.textContent).toBe('Café');
    expect(el.textContent).toMatch(/R\$\s?12,50/);
  });
  it('desabilita e avisa quando esgotado', () => {
    const el = montar({ nome: 'Café', preco: '12.5', estoque: '0' });
    expect(el.querySelector('button')?.disabled).toBe(true);
    expect(el.textContent).toContain('Esgotado');
  });
  it('dispara o evento adicionar', () => {
    const el = montar({ nome: 'Café', preco: '12.5', estoque: '3' });
    const fn = vi.fn(); el.addEventListener('adicionar', e => fn((e as CustomEvent).detail));
    el.querySelector('button')!.click();
    expect(fn).toHaveBeenCalledWith({ nome: 'Café', preco: 12.5 });
  });
  it('tolera preço inválido', () => {
    const el = montar({ nome: 'X', preco: 'abc', estoque: '1' });
    expect(el.textContent).toContain('Preço indisponível');
  });
  it('não interpreta HTML no nome (XSS)', () => {
    const el = montar({ nome: '<img src=x onerror=alert(1)>', preco: '1', estoque: '1' });
    expect(el.querySelector('img')).toBeNull();
  });
  it('o botão tem nome acessível', () => {
    const el = montar({ nome: 'Café', preco: '1', estoque: '1' });
    expect(el.querySelector('button')?.getAttribute('aria-label')).toBe('Adicionar Café ao carrinho');
  });
});
