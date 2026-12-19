// src/repos/tickets.mjs
// STUB de estudo: o livro assume "seu repositório existente" de tickets. Troque pelo acesso real ao banco.
const dados = new Map([
  ['T-1', { id: 'T-1', donoId: 'u1', assunto: 'Cancelamento de plano', corpo: 'Quero cancelar meu plano hoje. O atendimento anterior foi péssimo.' }],
  ['T-2', { id: 'T-2', donoId: 'u2', assunto: 'Dúvida sobre fatura', corpo: 'Não entendi uma cobrança de abril.' }]
]);
export const tickets = {
  async buscar(id) { return dados.get(id) ?? null; }
};
