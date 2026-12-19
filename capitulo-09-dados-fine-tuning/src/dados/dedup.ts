// src/dados/dedup.ts
import { createHash } from 'node:crypto';

export const normalizarParaDedup = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

export const hashTexto = (t: string) => createHash('sha256').update(t).digest('hex');

export function shingles(t: string, k = 2): Set<string> {
  const p = normalizarParaDedup(t).split(' ').filter(Boolean), s = new Set<string>();
  if (p.length === 0) return s;
  if (p.length < k) { s.add(p.join(' ')); return s; }
  for (let i = 0; i <= p.length - k; i++) s.add(p.slice(i, i + k).join(' '));
  return s;
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  let inter = 0; for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

export interface Removido<T> { item: T; similarCom: number; similaridade: number }

/** O(n²) no pior caso: bom até dezenas de milhares de itens. Para milhões, use MinHash com LSH. */
export function deduplicar<T>(itens: T[], texto: (i: T) => string, limiar = 0.85, k = 2): { mantidos: T[]; removidos: Removido<T>[] } {
  const vistos = new Map<string, number>(), mantidos: T[] = [], assinaturas: Set<string>[] = [], removidos: Removido<T>[] = [];
  for (const item of itens) {
    const h = hashTexto(normalizarParaDedup(texto(item)));
    if (vistos.has(h)) { removidos.push({ item, similarCom: vistos.get(h)!, similaridade: 1 }); continue; }
    const sh = shingles(texto(item), k);
    let melhor = -1, idx = -1;
    for (let i = 0; i < assinaturas.length; i++) { const j = jaccard(sh, assinaturas[i]); if (j > melhor) { melhor = j; idx = i; } }
    if (melhor >= limiar) { removidos.push({ item, similarCom: idx, similaridade: melhor }); continue; }
    vistos.set(h, mantidos.length); mantidos.push(item); assinaturas.push(sh);
  }
  return { mantidos, removidos };
}
