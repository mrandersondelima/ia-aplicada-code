const Pesquisa = Annotation.Root({
  tema: Annotation<string>,
  achados: Annotation<string[]>({ reducer: (a, b) => a.concat(b), default: () => [] }),
  relatorio: Annotation<string>
});

const g = new StateGraph(Pesquisa)
  .addNode('web', async s => ({ achados: [`web: ${s.tema}`] }))
  .addNode('docs', async s => ({ achados: [`docs: ${s.tema}`] }))
  .addNode('sintese', async s => ({ relatorio: s.achados.join(' | ') }))
  .addEdge(START, 'web').addEdge(START, 'docs')         // paralelo
  .addEdge('web', 'sintese').addEdge('docs', 'sintese') // converge
  .addEdge('sintese', END)
  .compile();
