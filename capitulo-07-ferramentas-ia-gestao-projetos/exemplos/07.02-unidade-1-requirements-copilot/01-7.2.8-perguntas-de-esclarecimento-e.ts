export const LACUNAS = ['erros', 'permissoes', 'dados-lgpd', 'desempenho', 'integracoes', 'acessibilidade', 'observabilidade', 'implantacao'] as const;

export async function analisarLacunas(llm: LLM, ex: ExtracaoT) {
  const resumo = ex.epicos.flatMap(e => e.historias.map(h => `- ${h.titulo}: ${h.criterios.map(c => c.titulo).join('; ')}`)).join('\n');
  const r = await pedirJSON(llm, z.object({ lacunas: z.array(z.object({ categoria: z.enum(LACUNAS), coberta: z.boolean(), pergunta: z.string() })) }), [
    { role: 'system', content: `Para cada categoria (${LACUNAS.join(', ')}), diga se as histórias abaixo a cobrem e, se não, escreva UMA pergunta objetiva ao solicitante. Responda JSON {"lacunas":[{"categoria","coberta","pergunta"}]}.` },
    { role: 'user', content: resumo }
  ]);
  return r.lacunas.filter(l => !l.coberta);
}
