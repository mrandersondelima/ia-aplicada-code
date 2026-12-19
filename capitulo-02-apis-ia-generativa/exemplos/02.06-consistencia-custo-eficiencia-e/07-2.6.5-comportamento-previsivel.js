const r = await anthropic.messages.create({
  model: MODELO_ANTHROPIC, max_tokens: 500,
  tools: [{ name: 'registrar_pedido', description: 'Registra os itens do pedido',
    input_schema: { type: 'object', properties: { itens: { type: 'array', items: { type: 'object',
      properties: { produto: { type: 'string' }, quantidade: { type: 'integer' } },
      required: ['produto', 'quantidade'] } } }, required: ['itens'] } }],
  tool_choice: { type: 'tool', name: 'registrar_pedido' },
  messages: [{ role: 'user', content: 'Quero 3 camisetas e 1 boné.' }],
});
const pedido = r.content.find(b => b.type === 'tool_use').input;
