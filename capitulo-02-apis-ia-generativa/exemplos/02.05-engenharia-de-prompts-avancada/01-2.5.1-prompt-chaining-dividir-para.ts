Etapa 1: extrair    -> da lista de comentários, extrai temas e citações (JSON)
Etapa 2: classificar -> sentimento e urgência por tema (JSON)
Etapa 3: priorizar   -> ordena temas por impacto (regras em código!)
Etapa 4: redigir     -> escreve o resumo executivo
import { gerar } from './llm.mjs';           // camada da seção 2.3
const M = 'gpt-6-luna';

async function json(system, prompt) {
  const { texto } = await gerar('openai', { modelo: M, system, prompt, temperatura: 0 });
  return JSON.parse(texto.replace(/^```json\s*|```$/g, '').trim());
}

async function relatorio(comentarios) {
  // 1. extrair
  const temas = await json(
    'Você extrai temas. Responda só com JSON: [{"tema": string, "citacoes": string[]}]',
    comentarios.join('\n'));

  // 2. classificar (uma chamada por tema, em paralelo)
  const classificados = await Promise.all(temas.map(async t => ({
    ...t,
    ...(await json(
      'Classifique o tema. Responda só com JSON: {"sentimento": "positivo"|"neutro"|"negativo", "urgencia": 1-5}',
      JSON.stringify(t))),
  })));

  // 3. priorizar: lógica determinística em código, não no LLM
  classificados.sort((a, b) => b.urgencia * b.citacoes.length - a.urgencia * a.citacoes.length);

  // 4. redigir
  const { texto } = await gerar('openai', {
    modelo: M, temperatura: 0.4,
    system: 'Você escreve resumos executivos claros, em português, até 150 palavras.',
    prompt: `Temas priorizados:\n${JSON.stringify(classificados, null, 2)}`,
  });
  return texto;
}
