let ativo = recepcao;
const transferir = {
  nome: 'transferir-para', descricao: 'Transfere o atendimento a outro especialista (cobranca ou tecnico), com um resumo do caso.',
  args: z.object({ para: z.enum(['cobranca', 'tecnico']), resumo: z.string().min(10) }),
  executar: async ({ para, resumo }: any) => { ativo = mapa[para]; pendente = resumo; return `Transferido para ${para}.`; }
};
// o laço externo, após cada resposta, verifica se `ativo` mudou e inicia o novo agente com `pendente` como contexto
