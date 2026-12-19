// src/dados/auditoria.ts
import { ExemploChat } from './esquema.js';
import { estimarTokens } from './limpeza.js';
import { hashTexto, normalizarParaDedup } from './dedup.js';

export interface RelatorioAuditoria {
  total: number; invalidos: { indice: number; motivo: string }[];
  tokens: { min: number; max: number; media: number; total: number }; acimaDoLimite: number[];
}

const textoDe = (e: ExemploChat) => e.messages.map(m => m.content).join('\n');

export function auditar(exemplos: unknown[], limiteTokens: number): RelatorioAuditoria {
  const invalidos: RelatorioAuditoria['invalidos'] = [], acimaDoLimite: number[] = [], tamanhos: number[] = [];
  exemplos.forEach((raw, indice) => {
    const r = ExemploChat.safeParse(raw);
    if (!r.success) { invalidos.push({ indice, motivo: r.error.issues.map(i => i.message).join('; ') }); return; }
    const n = estimarTokens(textoDe(r.data)); tamanhos.push(n);
    if (n > limiteTokens) acimaDoLimite.push(indice);
  });
  const total = tamanhos.reduce((s, x) => s + x, 0);
  return { total: exemplos.length, invalidos, acimaDoLimite, tokens: { min: Math.min(...tamanhos, Infinity), max: Math.max(...tamanhos, 0), media: tamanhos.length ? total / tamanhos.length : 0, total } };
}

/** Entradas (mensagens do user) que aparecem nos dois conjuntos, depois de normalizar. Deve ser vazio. */
export function vazamento(treino: ExemploChat[], teste: ExemploChat[]): string[] {
  const chave = (e: ExemploChat) => hashTexto(normalizarParaDedup(e.messages.filter(m => m.role === 'user').map(m => m.content).join(' ')));
  const noTreino = new Set(treino.map(chave));
  return teste.filter(e => noTreino.has(chave(e))).map(e => e.messages.filter(m => m.role === 'user').map(m => m.content).join(' '));
}
