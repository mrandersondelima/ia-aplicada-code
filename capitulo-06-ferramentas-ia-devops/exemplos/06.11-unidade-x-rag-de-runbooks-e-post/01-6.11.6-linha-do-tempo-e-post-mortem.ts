export async function rascunharPostmortem(llm: LLM, dados: { titulo: string; severidade: string; linha: Evento[]; metricas: ReturnType<typeof metricasDoIncidente>; runbooksUsados: string[] }) {
  const r = await llm.chat([
    { role: 'system', content: 'Você redige post-mortems blameless em português. Use o template fornecido. Use SOMENTE os dados. Não invente horários, números, causas nem nomes. Onde faltar dado, escreva "[LACUNA: ...]". Descreva papéis, não pessoas. Não atribua culpa.' },
    { role: 'user', content: `Template:\n${TEMPLATE}\n\nDADOS:\n${JSON.stringify(dados, null, 1)}` }
  ]);
  const horariosInventados = [...r.content.matchAll(/\b(\d{2}:\d{2})\b/g)].map(m => m[1]).filter(h => !JSON.stringify(dados).includes(h));
  return { rascunho: r.content, alertas: horariosInventados.length ? [`Horários que não estão nos dados: ${[...new Set(horariosInventados)].join(', ')}`] : [] };
}
declare const TEMPLATE: string;
