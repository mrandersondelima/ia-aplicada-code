async function escreverComRevisao(pedido, rodadas = 2) {
  let rascunho = (await gerar('openai', { modelo: M, system: 'Você é redator técnico.', prompt: pedido })).texto;
  for (let i = 0; i < rodadas; i++) {
    const critica = (await gerar('openai', {
      modelo: M, temperatura: 0,
      system: 'Você é um revisor rigoroso. Liste problemas objetivos (fatos, clareza, estrutura). Se não houver, responda apenas "OK".',
      prompt: rascunho })).texto;
    if (critica.trim() === 'OK') break;
    rascunho = (await gerar('openai', {
      modelo: M, system: 'Reescreva o texto corrigindo os problemas listados, sem cortar conteúdo correto.',
      prompt: `Texto:\n${rascunho}\n\nProblemas:\n${critica}` })).texto;
  }
  return rascunho;
}
