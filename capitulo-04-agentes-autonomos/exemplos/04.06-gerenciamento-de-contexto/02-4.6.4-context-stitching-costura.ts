export async function costurar(llm: LLM, msgs: Msg[], manter = 6): Promise<Msg[]> {
  const sistema = msgs.filter(m => m.role === 'system');
  const corpo = msgs.filter(m => m.role !== 'system');
  if (corpo.length <= manter + 2) return msgs;

  let corte = corpo.length - manter;
  while (corte < corpo.length && corpo[corte].role === 'tool') corte++;
  const antigas = corpo.slice(0, corte), recentes = corpo.slice(corte);

  const r = await llm.chat([
    { role: 'system', content: 'Resuma o trabalho do agente até aqui em português, em tópicos curtos: OBJETIVO; FATOS CONFIRMADOS (preserve números, IDs e nomes exatos); DECISÕES; TENTATIVAS QUE FALHARAM; PENDÊNCIAS. Não invente nada.' },
    { role: 'user', content: antigas.map(m => `[${m.role}] ${m.content}`).join('\n').slice(0, 20000) }
  ]);
  return [...sistema, { role: 'user', content: `Resumo do trabalho anterior:\n${r.content}` }, ...recentes];
}
