// packages/core/src/rag/ingestao.ts
import { createHash, randomUUID } from 'node:crypto';
import { dividirPorParagrafos, comContexto, type OpcoesChunk } from './chunking.js';
import type { ArmazemVetorial, Embedder, TrechoArmazenado } from './tipos.js';

export interface ResultadoIngestao { documentoId: string; trechos: number; duplicado: boolean }

export async function ingerir(
  deps: { armazem: ArmazemVetorial; embedder: Embedder; chunk?: OpcoesChunk; lote?: number },
  entrada: { tenantId: string; titulo: string; texto: string }
): Promise<ResultadoIngestao> {
  const { armazem, embedder } = deps;
  const chunk = deps.chunk ?? { tamanho: 1500, sobreposicao: 200 };
  const lote = deps.lote ?? 64;
  const texto = entrada.texto.replace(/\r\n/g, '\n').trim();
  if (texto.length === 0) throw new Error('Documento vazio');

  const hash = createHash('sha256').update(texto).digest('hex');
  const existente = await armazem.documentoPorHash(entrada.tenantId, hash);
  if (existente) return { documentoId: existente.id, trechos: 0, duplicado: true };

  const pedacos = dividirPorParagrafos(texto, chunk).map(p => comContexto(entrada.titulo, p));
  const vetores: number[][] = [];
  for (let i = 0; i < pedacos.length; i += lote) {
    vetores.push(...await embedder.embed(pedacos.slice(i, i + lote)));
  }
  const documentoId = randomUUID();
  const trechos: TrechoArmazenado[] = pedacos.map((texto, posicao) => ({
    id: randomUUID(), tenantId: entrada.tenantId, documentoId, titulo: entrada.titulo, posicao, texto, embedding: vetores[posicao]!
  }));
  await armazem.inserirDocumento({ id: documentoId, tenantId: entrada.tenantId, titulo: entrada.titulo, hash }, trechos);
  return { documentoId, trechos: trechos.length, duplicado: false };
}
