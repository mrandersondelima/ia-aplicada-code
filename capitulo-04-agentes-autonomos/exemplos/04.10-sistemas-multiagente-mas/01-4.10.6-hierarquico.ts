class EquipeComoAgente extends Agente {
  constructor(nome: string, papel: string, private llm2: LLM, private membros: Agente[]) { super(nome, papel, llm2); }
  async agir(tarefa: string, contexto = '') { return (await supervisionar(this.llm2, this.membros, `${tarefa}\n${contexto}`, 4)).resposta; }
}
// const pesquisa = new EquipeComoAgente('Pesquisa', 'coleta e valida dados', llm, [web, docs, analistaDeDados]);
// const redacao  = new EquipeComoAgente('Redação', 'escreve e revisa', llm, [redator, revisor]);
// supervisionar(llm, [pesquisa, redacao], objetivo)
