export const agenteDe = (nome: string, descricao: string, f: (e: Readonly<Estado>) => Promise<Partial<Estado> & { _proximo?: string; _fim?: boolean }> | (Partial<Estado> & { _proximo?: string; _fim?: boolean })): Agente =>
  ({ nome, descricao, executar: async (e) => f(e) });
