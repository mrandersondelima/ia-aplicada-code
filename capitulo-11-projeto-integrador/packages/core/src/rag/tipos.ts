// packages/core/src/rag/tipos.ts
export interface Embedder { readonly dimensao: number; embed(textos: string[]): Promise<number[][]> }

export interface Uso { tokensEntrada: number; tokensSaida: number }
export interface ModeloDeLinguagem { gerar(prompt: { sistema: string; usuario: string }): Promise<{ texto: string; uso: Uso }> }

export interface DocumentoRegistro { id: string; tenantId: string; titulo: string; hash: string }
export interface TrechoArmazenado { id: string; tenantId: string; documentoId: string; titulo: string; posicao: number; texto: string; embedding: number[] }
export interface Achado { id: string; documentoId: string; titulo: string; posicao: number; texto: string; score: number }

export interface ArmazemVetorial {
  documentoPorHash(tenantId: string, hash: string): Promise<DocumentoRegistro | undefined>;
  inserirDocumento(doc: DocumentoRegistro, trechos: TrechoArmazenado[]): Promise<void>;
  buscar(tenantId: string, consulta: number[], k: number): Promise<Achado[]>;
  removerDocumento(tenantId: string, documentoId: string): Promise<number>; // devolve trechos removidos
  listarDocumentos(tenantId: string): Promise<DocumentoRegistro[]>;
}
