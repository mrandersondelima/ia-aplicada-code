const r = await anthropic.messages.create({
  model: MODELO_ANTHROPIC, max_tokens: 600,
  messages: [{ role: 'user', content: [
    { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: bytes.toString('base64') } },
    { type: 'text', text: 'Descreva a imagem e liste os objetos visíveis.' },
  ] }],
});
