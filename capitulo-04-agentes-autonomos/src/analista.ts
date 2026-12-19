// src/analista.ts
import { Annotation, StateGraph, START, END, MemorySaver } from '@langchain/langgraph';
import * as z from 'zod/v4';
import type { LLM } from './llm.js';
import { Toolbox } from './ferramentas.js';
import { MemoriaLonga } from './memoria.js';
import { Observador } from './observador.js';
import { Guarda } from './guardrails.js';
import { agenteSeguro } from './agenteSeguro.js';
import { registrarEpisodio } from './episodios.js';

const E = Annotation.Root({
  usuario: Annotation<string>,
  objetivo: Annotation<string>,
  licoes: Annotation<string[]>({ reducer: (_a, n) => n, default: () => [] }),
  plano: Annotation<string[]>({ reducer: (_a, n) => n, default: () => [] }),
  resultados: Annotation<string[]>({ reducer: (a, n) => a.concat(n), default: () => [] }),
  falhas: Annotation<number>({ reducer: (_a, n) => n, default: () => 0 }),
  relatorio: Annotation<string>({ reducer: (_a, n) => n, default: () => '' }),
  aprovado: Annotation<boolean>({ reducer: (_a, n) => n, default: () => false })
});
type Est = typeof E.State;

export function montarAnalista(llm: LLM, tools: Toolbox, mem: MemoriaLonga, obs: Observador) {
  const guarda = () => new Guarda({
    ferramentasPermitidas: new Set(['cotacao-moeda', 'dados-produto', 'calcular-crescimento']),
    precisaAprovacao: new Set(), maxIdenticas: 2, maxChamadasPorFerramenta: 10
  });

  const recordar = async (s: Est) => ({ licoes: (await mem.buscar(s.usuario, s.objetivo, 3)).map(f => f.texto) });

  const planejar = async (s: Est) => {
    const r = await llm.chat([
      { role: 'system', content: 'Você planeja análises. Responda APENAS JSON {"passos":[...]} com 2 a 5 passos curtos, que usem as ferramentas disponíveis. Passos já feitos não se repetem.' },
      { role: 'user', content: `Objetivo: ${s.objetivo}\nLições anteriores:\n${s.licoes.join('\n') || '(nenhuma)'}\nJá feito:\n${s.resultados.join('\n') || '(nada)'}` }
    ]);
    const json = r.content.match(/\{[\s\S]*\}/)?.[0] ?? '{}';
    const p = z.object({ passos: z.array(z.string()).min(1).max(6) }).safeParse(JSON.parse(json));
    return { plano: p.success ? p.data.passos : [s.objetivo] };      // plano de reserva: o próprio objetivo
  };

  const executar = async (s: Est) => {
    const passo = s.plano[0];
    const r = await agenteSeguro(llm, tools, guarda(), async () => false, obs,
      `Objetivo geral: ${s.objetivo}\nExecute SOMENTE este passo e responda com os fatos obtidos: ${passo}\nContexto:\n${s.resultados.join('\n') || '(nada)'}`,
      { maxPassos: 6, maxTokens: 30_000, maxMs: 60_000 });
    if (r.motivo !== 'concluido') return { falhas: s.falhas + 1 };
    return { plano: s.plano.slice(1), resultados: [`${passo} => ${r.resposta}`], falhas: 0 };
  };

  const sintetizar = async (s: Est) => {
    const r = await llm.chat([
      { role: 'system', content: 'Escreva um relatório curto em português usando SOMENTE os fatos fornecidos. Cada número deve vir dos fatos. Se faltar dado, diga que falta.' },
      { role: 'user', content: `Objetivo: ${s.objetivo}\nFatos:\n${s.resultados.join('\n')}` }
    ]);
    return { relatorio: r.content };
  };

  const revisar = async (s: Est) => {
    const r = await llm.chat([
      { role: 'system', content: 'Verifique se TODOS os números do relatório aparecem nos fatos. Responda APROVADO ou liste os números sem fonte.' },
      { role: 'user', content: `Fatos:\n${s.resultados.join('\n')}\n\nRelatório:\n${s.relatorio}` }
    ]);
    return { aprovado: r.content.trim().startsWith('APROVADO') };
  };

  const aprender = async (s: Est) => {
    await registrarEpisodio(llm, mem, s.usuario, s.objetivo, s.resultados.join('\n'), s.aprovado);
    return {};
  };

  return new StateGraph(E)
    .addNode('recordar', recordar)
    .addNode('planejar', planejar)
    .addNode('executar', executar)
    .addNode('sintetizar', sintetizar)
    .addNode('revisar', revisar)
    .addNode('aprender', aprender)
    .addEdge(START, 'recordar')
    .addEdge('recordar', 'planejar')
    .addConditionalEdges('planejar', () => 'executar', ['executar'])
    .addConditionalEdges('executar', s =>
      s.falhas >= 2 ? 'sintetizar'               // desiste do passo, relata o que tem
      : s.falhas > 0 ? 'planejar'               // replaneja
      : s.plano.length ? 'executar' : 'sintetizar', ['executar', 'planejar', 'sintetizar'])
    .addEdge('sintetizar', 'revisar')
    .addConditionalEdges('revisar', s => (s.aprovado ? 'aprender' : 'aprender'), ['aprender'])
    .addEdge('aprender', END)
    .compile({ checkpointer: new MemorySaver() });
}
