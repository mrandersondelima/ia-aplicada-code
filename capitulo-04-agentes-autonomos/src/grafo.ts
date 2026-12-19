// src/grafo.ts
import { Annotation, StateGraph, START, END } from '@langchain/langgraph';
import type { LLM, Msg } from './llm.js';
import { Toolbox } from './ferramentas.js';

const Estado = Annotation.Root({
  msgs: Annotation<Msg[]>({ reducer: (atual, novo) => atual.concat(novo), default: () => [] }),
  passos: Annotation<number>({ reducer: (_a, n) => n, default: () => 0 }),
  erro: Annotation<string | null>({ reducer: (_a, n) => n, default: () => null })
});
type E = typeof Estado.State;

export function montarAgente(llm: LLM, tools: Toolbox, maxPassos = 8) {
  const noModelo = async (s: E) => {
    const r = await llm.chat(s.msgs, tools.specs());
    return { msgs: [{ role: 'assistant', content: r.content, toolCalls: r.toolCalls } as Msg], passos: s.passos + 1 };
  };

  const noFerramentas = async (s: E) => {
    const ultimo = s.msgs.at(-1)!;
    const saidas: Msg[] = [];
    for (const c of ultimo.toolCalls ?? []) {
      const o = await tools.executar(c);
      saidas.push({ role: 'tool', toolCallId: c.id, content: o.erro ? `ERRO: ${o.texto}` : o.texto });
    }
    return { msgs: saidas };
  };

  const rotear = (s: E): 'ferramentas' | typeof END => {
    const ultimo = s.msgs.at(-1)!;
    if (s.passos >= maxPassos) return END;                    // limite de passos também no grafo
    return ultimo.toolCalls?.length ? 'ferramentas' : END;
  };

  return new StateGraph(Estado)
    .addNode('modelo', noModelo)
    .addNode('ferramentas', noFerramentas)
    .addEdge(START, 'modelo')
    .addConditionalEdges('modelo', rotear, ['ferramentas', END])
    .addEdge('ferramentas', 'modelo')
    .compile();
}
