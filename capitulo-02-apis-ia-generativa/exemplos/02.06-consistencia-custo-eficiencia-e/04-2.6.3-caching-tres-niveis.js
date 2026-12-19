const entradas = [];     // { vetor, resposta }  (em produção: pgvector/Redis)

async function comCacheSemantico(pergunta, responder, limiar = 0.92) {
  const vetor = (await openai.embeddings.create({
    model: 'text-embedding-3-small', input: pergunta })).data[0].embedding;

  let melhor = { score: 0 };
  for (const e of entradas) {
    const score = cosseno(vetor, e.vetor);        // função do Capítulo 1, seção 1.2
    if (score > melhor.score) melhor = { score, ...e };
  }
  if (melhor.score >= limiar) return { resposta: melhor.resposta, cache: true };

  const resposta = await responder(pergunta);
  entradas.push({ vetor, resposta });
  return { resposta, cache: false };
}
