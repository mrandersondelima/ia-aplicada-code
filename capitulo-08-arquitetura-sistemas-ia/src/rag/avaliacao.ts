// src/rag/avaliacao.ts
export interface CasoRecuperacao { pergunta: string; relevantes: string[] }          // ids de documentos (docId)

export const recallAtK = (ranking: string[], relevantes: string[], k: number) =>
  relevantes.length ? relevantes.filter(r => ranking.slice(0, k).includes(r)).length / relevantes.length : 0;
export const reciprocoRank = (ranking: string[], relevantes: string[]) => { const i = ranking.findIndex(id => relevantes.includes(id)); return i < 0 ? 0 : 1 / (i + 1); };

/** `buscar` devolve docIds (sem repetições) em ordem de relevância. */
export async function avaliarRecuperacao(casos: CasoRecuperacao[], buscar: (q: string) => Promise<string[]>, k = 4) {
  let rec = 0, mrr = 0; const falhas: string[] = [];
  for (const c of casos) {
    const rank = await buscar(c.pergunta);
    const r = recallAtK(rank, c.relevantes, k); rec += r; mrr += reciprocoRank(rank, c.relevantes);
    if (r < 1) falhas.push(c.pergunta);
  }
  return { recallAtK: rec / casos.length, mrr: mrr / casos.length, falhas };
}
