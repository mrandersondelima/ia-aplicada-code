async function comprimir(historico, limite = 20) {
  if (historico.length <= limite) return historico;
  const [sistema, ...resto] = historico;
  const antigas = resto.slice(0, -10);
  const recentes = resto.slice(-10);
  const r = await openai.chat.completions.create({
    model: MODELO,
    messages: [
      { role: 'system', content: 'Resuma a conversa em até 150 palavras, preservando fatos, decisões e preferências.' },
      { role: 'user', content: antigas.map(m => `${m.role}: ${m.content}`).join('\n') },
    ],
  });
  return [sistema, { role: 'system', content: `Resumo anterior: ${r.choices[0].message.content}` }, ...recentes];
}
