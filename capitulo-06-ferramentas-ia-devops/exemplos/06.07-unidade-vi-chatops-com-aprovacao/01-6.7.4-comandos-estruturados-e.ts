export async function interpretarNL(llm: LLM, frase: string): Promise<ComandoT | { duvida: string }> {
  const r = await llm.chat([
    { role: 'system', content: 'Converta o pedido em UM comando JSON com campo "acao" (deploy|scale|rollback|investigar) e os campos do esquema. Se faltar app, ambiente, versão ou número, responda {"duvida":"o que falta"}. Não invente valores. Só JSON.' },
    { role: 'user', content: frase }
  ]);
  const j = JSON.parse(r.content.match(/\{[\s\S]*\}/)?.[0] ?? '{}');
  if (j.duvida) return { duvida: String(j.duvida) };
  return Comando.parse(j);                                       // lança erro se o modelo errar o formato
}
