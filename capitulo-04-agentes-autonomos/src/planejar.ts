// src/planejar.ts
import * as z from 'zod/v4';
import type { LLM } from './llm.js';
import { Toolbox } from './ferramentas.js';
import { rodarAgente } from './agente.js';

const Plano = z.object({ passos: z.array(z.string()).min(1).max(8) });

async function gerarPlano(llm: LLM, objetivo: string, feitos: string[] = []): Promise<string[]> {
  const r = await llm.chat([
    { role: 'system', content: 'Você é um planejador. Responda APENAS JSON: {"passos":["..."]} com 1 a 8 passos curtos, na ordem de execução. Se algum passo já foi feito, não o repita.' },
    { role: 'user', content: `Objetivo: ${objetivo}\nPassos já concluídos:\n${feitos.map((f, i) => `${i + 1}. ${f}`).join('\n') || '(nenhum)'}` }
  ]);
  const json = r.content.match(/\{[\s\S]*\}/)?.[0] ?? '{}';
  return Plano.parse(JSON.parse(json)).passos;
}

export async function planejarEExecutar(llm: LLM, tools: Toolbox, objetivo: string) {
  let plano = await gerarPlano(llm, objetivo);
  const feitos: string[] = [];
  const resultados: string[] = [];
  let replanejamentos = 0;

  while (plano.length) {
    const passo = plano.shift()!;
    const r = await rodarAgente(llm, tools, `Tarefa geral: ${objetivo}\nExecute APENAS este passo: ${passo}\nContexto até agora:\n${resultados.join('\n') || '(nada)'}`, { maxPassos: 5 });
    if (r.motivo !== 'concluido') {
      if (++replanejamentos > 2) return { ok: false as const, feitos, resultados };
      plano = await gerarPlano(llm, objetivo, feitos);      // replanejar a partir do que já foi feito
      continue;
    }
    feitos.push(passo);
    resultados.push(`${passo} => ${r.resposta}`);
  }
  return { ok: true as const, feitos, resultados };
}
