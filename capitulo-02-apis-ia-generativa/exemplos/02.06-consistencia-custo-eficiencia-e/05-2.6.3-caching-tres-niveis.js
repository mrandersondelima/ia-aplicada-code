// Anthropic: cache de um documento grande reutilizado em muitas perguntas
const r = await anthropic.messages.create({
  model: MODELO_ANTHROPIC, max_tokens: 400,
  system: [
    { type: 'text', text: 'Responda com base no manual abaixo.' },
    { type: 'text', text: manualGigante, cache_control: { type: 'ephemeral' } },   // <- marca o fim do prefixo
  ],
  messages: [{ role: 'user', content: pergunta }],
});
console.log(r.usage);   // cache_creation_input_tokens, cache_read_input_tokens
