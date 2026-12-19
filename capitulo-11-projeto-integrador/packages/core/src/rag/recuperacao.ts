// packages/core/src/rag/recuperacao.ts
import type { Achado, ArmazemVetorial, Embedder } from './tipos.js';
import { palavras } from './falsos.js';

export interface OpcoesBusca { k?: number; scoreMinimo?: number; alfa?: number; candidatos?: number }

export function pontuacaoLexical(pergunta: string, trecho: string): number {
  const q = new Set(palavras(pergunta));
  if (q.size === 0) return 0;
  const t = new Set(palavras(trecho));
  let achadas = 0;
  for (const w of q) if (t.has(w)) achadas++;
  return achadas / q.size;
}

export async function recuperar(
  deps: { armazem: ArmazemVetorial; embedder: Embedder },
  tenantId: string, pergunta: string, op: OpcoesBusca = {}
): Promise<Achado[]> {
  const k = op.k ?? 5, alfa = op.alfa ?? 0.7, candidatos = op.candidatos ?? k * 4, minimo = op.scoreMinimo ?? 0.2;
  if (alfa < 0 || alfa > 1) throw new Error('alfa deve estar em [0, 1]');
  const [vetor] = await deps.embedder.embed([pergunta]);
  const achados = await deps.armazem.buscar(tenantId, vetor!, candidatos);
  return achados
    .map(a => ({ ...a, score: alfa * a.score + (1 - alfa) * pontuacaoLexical(pergunta, a.texto) }))
    .filter(a => a.score >= minimo)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
