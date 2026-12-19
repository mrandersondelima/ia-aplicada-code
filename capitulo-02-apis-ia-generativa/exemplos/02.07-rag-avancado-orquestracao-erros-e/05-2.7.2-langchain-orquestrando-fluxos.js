import { RunnableLambda, RunnablePassthrough, RunnableSequence } from '@langchain/core/runnables';

const recuperar = RunnableLambda.from(async pergunta => {
  const trechos = await buscarTrechos(pergunta);         // sua função: SQL/pgvector do Capítulo 1
  return trechos.map((t, i) => `[${i + 1}] ${t.conteudo}`).join('\n\n');
});

const promptRag = ChatPromptTemplate.fromMessages([
  ['system', 'Responda só com o contexto. Cite [n]. Se não houver resposta, diga "Não encontrei".'],
  ['human', 'Contexto:\n{contexto}\n\nPergunta: {pergunta}'],
]);

const rag = RunnableSequence.from([
  { contexto: recuperar, pergunta: new RunnablePassthrough() },
  promptRag, modelo, new StringOutputParser(),
]);

console.log(await rag.invoke('Qual o prazo de reembolso?'));
