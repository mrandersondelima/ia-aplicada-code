// src/verificaUI.ts   (npm i jsdom && npm i -D @types/jsdom)
import { JSDOM } from 'jsdom';

export interface Achado { regra: string; gravidade: 'erro' | 'aviso'; detalhe: string }

export function verificarHTML(html: string, tokensPermitidos: Set<string>): Achado[] {
  const doc = new JSDOM(html).window.document;
  const a: Achado[] = [];
  const add = (regra: string, gravidade: Achado['gravidade'], detalhe: string) => a.push({ regra, gravidade, detalhe });

  if (!doc.documentElement.getAttribute('lang')) add('html-lang', 'erro', '<html> sem atributo lang');
  if (!doc.title.trim()) add('title', 'erro', 'página sem <title>');
  if (!doc.querySelector('meta[name=viewport]')) add('viewport', 'aviso', 'sem meta viewport (responsividade)');
  if (doc.querySelectorAll('main').length !== 1) add('main', 'aviso', 'esperado exatamente 1 <main>');
  if (doc.querySelectorAll('h1').length !== 1) add('h1', 'aviso', 'esperado exatamente 1 <h1>');

  doc.querySelectorAll('img').forEach(i => { if (!i.hasAttribute('alt')) add('img-alt', 'erro', `img sem alt: ${i.getAttribute('src')}`); });

  doc.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea').forEach(el => {
    const id = el.getAttribute('id');
    const rotulado = (id && doc.querySelector(`label[for="${id}"]`)) || el.closest('label') || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby');
    if (!rotulado) add('label', 'erro', `campo sem rótulo: <${el.tagName.toLowerCase()} name="${el.getAttribute('name') ?? ''}">`);
  });

  doc.querySelectorAll('button, a[href]').forEach(el => {
    if (!el.textContent?.trim() && !el.getAttribute('aria-label')) add('nome-acessivel', 'erro', `${el.tagName.toLowerCase()} sem texto nem aria-label`);
  });

  doc.querySelectorAll('div[onclick], span[onclick]').forEach(() => add('semantica', 'aviso', 'elemento não semântico com onclick: prefira <button>'));

  // cores literais fora dos tokens
  const css = [...doc.querySelectorAll('style')].map(s => s.textContent ?? '').join('\n');
  const literais = new Set(css.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []);
  literais.forEach(c => { if (!tokensPermitidos.has(c.toLowerCase())) add('token-cor', 'aviso', `cor ${c} fora dos tokens`); });
  return a;
}
