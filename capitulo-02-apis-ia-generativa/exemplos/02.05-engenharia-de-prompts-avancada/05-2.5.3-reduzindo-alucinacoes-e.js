async function votar(prompt, n = 5) {
  const respostas = await Promise.all(Array.from({ length: n }, () =>
    gerar('openai', { modelo: M, prompt, system: 'Responda apenas com o valor final.', temperatura: 0.8 })));
  const contagem = new Map();
  for (const { texto } of respostas) contagem.set(texto.trim(), (contagem.get(texto.trim()) ?? 0) + 1);
  return [...contagem.entries()].sort((a, b) => b[1] - a[1])[0];   // [resposta, votos]
}
