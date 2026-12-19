// src/crm/crmApi.ts
// STUB de estudo: o livro assume um cliente HTTP da API oficial do seu CRM.
// Troque pelo cliente real; aqui há dados em memória para o servidor rodar e ser testado.
export interface Conta { id: string; nome: string; plano: string; responsavel: string }
const contas: Conta[] = [
  { id: 'C-1001', nome: 'Acme Brasil', plano: 'enterprise', responsavel: 'ana' },
  { id: 'C-1002', nome: 'Padaria Estrela', plano: 'basico', responsavel: 'bruno' }
];
const notas: Array<{ id: string; contaId: string; nota: string; autor: string; origem: string }> = [];

export const crmApi = {
  async buscarContas(consulta: string, opcoes: { limite: number; solicitante: string }): Promise<Conta[]> {
    const q = consulta.toLowerCase();
    return contas.filter(c => c.nome.toLowerCase().includes(q) || c.id.toLowerCase() === q).slice(0, opcoes.limite);
  },
  async criarNota(contaId: string, nota: string, meta: { autor: string; origem: string }): Promise<string> {
    const id = `N-${notas.length + 1}`;
    notas.push({ id, contaId, nota, ...meta });
    return id;
  }
};
