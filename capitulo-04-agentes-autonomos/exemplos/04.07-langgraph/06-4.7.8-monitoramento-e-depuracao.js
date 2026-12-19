test('grafo ReAct conclui com LLM falso', async () => {
  const llm = new LLMFalso([
    { toolCalls: [{ id: 'a', name: 'somar', args: { a: 2, b: 3 } }] },
    m => ({ content: `Resultado: ${m.at(-1)!.content}` })
  ]);
  const saida = await montarAgente(llm, tools).invoke({ msgs: [{ role: 'user', content: '2+3?' }] });
  assert.equal(saida.msgs.at(-1)!.content, 'Resultado: 5');
});
