// src/legado/adaptadorErp.ts
// STUB de estudo: o livro assume um adaptador que encapsula o SOAP do ERP e devolve JSON.
// Troque pela integração real (com timeout e cache); aqui há dados em memória.
const saldos = new Map<string, { disponivel: number; diasReposicao: number }>([
  ['CAFE-500G', { disponivel: 120, diasReposicao: 7 }],
  ['FILTRO-V60', { disponivel: 0, diasReposicao: 14 }]
]);
export const erp = {
  async saldo(sku: string): Promise<{ disponivel: number; diasReposicao: number } | null> {
    return saldos.get(sku) ?? null;
  }
};
