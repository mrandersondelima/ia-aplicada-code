// Anthropic com PDF
const pdf = (await fs.readFile('fatura.pdf')).toString('base64');
const r = await anthropic.messages.create({
  model: MODELO_ANTHROPIC, max_tokens: 1500,
  messages: [{ role: 'user', content: [
    { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: pdf } },
    { type: 'text', text: 'Extraia fornecedor, número da fatura, vencimento e total em JSON.' },
  ] }],
});
