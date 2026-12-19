// src/rag/trechos.ts
export interface Chunk { id: string; docId: string; texto: string; meta: Record<string, string> }

export function dividir(docId: string, texto: string, o: { tamanho?: number; sobreposicao?: number; meta?: Record<string, string> } = {}): Chunk[] {
  const tam = o.tamanho ?? 800, sob = o.sobreposicao ?? 100;
  if (sob >= tam) throw new Error('A sobreposição deve ser menor que o tamanho');
  const paragrafos = texto.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const partes: string[] = []; let atual = '';
  for (const p of paragrafos) {
    if (p.length > tam) {                                          // parágrafo gigante: fatia por janela
      if (atual) { partes.push(atual); atual = ''; }
      for (let i = 0; i < p.length; i += tam - sob) { partes.push(p.slice(i, i + tam)); if (i + tam >= p.length) break; }
      continue;
    }
    if (atual && (atual + '\n\n' + p).length > tam) { partes.push(atual); atual = atual.slice(-sob) + '\n\n' + p; }   // sobreposição: cauda do trecho anterior
    else atual = atual ? atual + '\n\n' + p : p;
  }
  if (atual) partes.push(atual);
  return partes.map((t, i) => ({ id: `${docId}#${i}`, docId, texto: t, meta: o.meta ?? {} }));
}
