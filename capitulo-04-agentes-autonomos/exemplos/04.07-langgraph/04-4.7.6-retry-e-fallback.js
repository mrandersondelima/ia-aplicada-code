const Est = Annotation.Root({
  entrada: Annotation<string>,
  saida: Annotation<string | null>({ reducer: (_a, n) => n, default: () => null }),
  erro: Annotation<string | null>({ reducer: (_a, n) => n, default: () => null }),
  tentativas: Annotation<number>({ reducer: (_a, n) => n, default: () => 0 })
});

const g = (principal: LLM, reserva: LLM) => new StateGraph(Est)
  .addNode('principal', async s => {
    try { return { saida: (await principal.chat([{ role: 'user', content: s.entrada }])).content, erro: null }; }
    catch (e) { return { erro: (e as Error).message, tentativas: s.tentativas + 1 }; }
  })
  .addNode('reserva', async s => {
    try { return { saida: (await reserva.chat([{ role: 'user', content: s.entrada }])).content, erro: null }; }
    catch (e) { return { erro: (e as Error).message }; }
  })
  .addNode('resposta-segura', async () => ({ saida: 'Não consegui responder agora. Seu pedido foi registrado para análise.' }))
  .addEdge(START, 'principal')
  .addConditionalEdges('principal', s => !s.erro ? END : s.tentativas < 2 ? 'principal' : 'reserva', ['principal', 'reserva', END])
  .addConditionalEdges('reserva', s => (s.erro ? 'resposta-segura' : END), ['resposta-segura', END])
  .addEdge('resposta-segura', END)
  .compile();
