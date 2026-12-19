export async function escolherPlaybook(llm: LLM, pbs: { id: string; alerta: string; quando: string }[], diag: string): Promise<string | null> {
  const r = await llm.chat([
    { role: 'system', content: `Escolha o playbook que melhor se aplica ao diagnóstico, ou "nenhum". Opções:\n${pbs.map(p => `- ${p.id}: ${p.quando}`).join('\n')}\nResponda só com o ID ou "nenhum". Na dúvida, "nenhum".` },
    { role: 'user', content: diag }
  ]);
  const id = r.content.trim().replace(/[`"']/g, '');
  return pbs.some(p => p.id === id) ? id : null;               // qualquer coisa fora da lista vira "nenhum"
}
