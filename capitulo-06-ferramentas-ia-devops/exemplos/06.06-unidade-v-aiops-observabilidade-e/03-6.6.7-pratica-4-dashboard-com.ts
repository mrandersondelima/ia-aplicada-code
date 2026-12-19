export async function explicarAnomalia(llm: LLM, ctx: { metrica: string; escore: number; correlacoes: unknown; deploysRecentes: string[] }) {
  const r = await llm.chat([
    { role: 'system', content: 'Você é SRE. Explique a anomalia em até 5 frases usando SOMENTE os dados. Liste hipóteses ordenadas por plausibilidade e o que checar para cada uma. Se faltar dado, diga.' },
    { role: 'user', content: JSON.stringify(ctx) }
  ]);
  return r.content;
}
