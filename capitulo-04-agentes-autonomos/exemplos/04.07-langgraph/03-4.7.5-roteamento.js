const Atend = Annotation.Root({
  pergunta: Annotation<string>,
  categoria: Annotation<'faturamento' | 'tecnico' | 'geral'>,
  resposta: Annotation<string>
});

const classificar = (llm: LLM) => async (s: typeof Atend.State) => {
  const r = await llm.chat([
    { role: 'system', content: 'Classifique a pergunta em UMA palavra: faturamento, tecnico ou geral.' },
    { role: 'user', content: s.pergunta }
  ]);
  const c = r.content.trim().toLowerCase();
  return { categoria: (['faturamento', 'tecnico'].includes(c) ? c : 'geral') as any };   // sempre cair em valor válido
};

const grafoAtend = (llm: LLM) => new StateGraph(Atend)
  .addNode('classificar', classificar(llm))
  .addNode('faturamento', async s => ({ resposta: `[faturamento] ${s.pergunta}` }))
  .addNode('tecnico', async s => ({ resposta: `[técnico] ${s.pergunta}` }))
  .addNode('geral', async s => ({ resposta: `[geral] ${s.pergunta}` }))
  .addEdge(START, 'classificar')
  .addConditionalEdges('classificar', s => s.categoria, ['faturamento', 'tecnico', 'geral'])
  .addEdge('faturamento', END).addEdge('tecnico', END).addEdge('geral', END)
  .compile();
