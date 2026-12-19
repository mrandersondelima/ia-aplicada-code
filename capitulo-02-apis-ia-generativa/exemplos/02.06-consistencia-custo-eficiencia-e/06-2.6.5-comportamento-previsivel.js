const r = await openai.chat.completions.create({
  model: 'gpt-6-luna',
  messages: [
    { role: 'system', content: 'Extraia os dados do pedido.' },
    { role: 'user', content: 'Quero 3 camisetas M azuis e 1 boné preto para amanhã.' },
  ],
  response_format: {
    type: 'json_schema',
    json_schema: {
      name: 'pedido', strict: true,
      schema: {
        type: 'object',
        properties: {
          itens: { type: 'array', items: { type: 'object',
            properties: { produto: { type: 'string' }, quantidade: { type: 'integer' },
                          tamanho: { type: ['string', 'null'] }, cor: { type: ['string', 'null'] } },
            required: ['produto', 'quantidade', 'tamanho', 'cor'], additionalProperties: false } },
          entrega: { type: ['string', 'null'] },
        },
        required: ['itens', 'entrega'], additionalProperties: false,
      },
    },
  },
});
const pedido = JSON.parse(r.choices[0].message.content);   // garantido pelo schema (exceto recusas/cortes)
