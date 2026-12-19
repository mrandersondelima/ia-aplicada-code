// src/reuniao/consolidar.ts
import { extrairDoBloco, type ExtracaoT } from './extracao.js';
import { verificarExtracao, deduplicar, resolverPrazo, type Problema } from './verificar.js';
import { blocos, unirConsecutivas, type Reuniao } from './tipos.js';
import type { LLM } from '../llm.js';

export async function processarReuniao(llm: LLM, original: Reuniao, tamanhoBloco = 60) {
  const r: Reuniao = { ...original, falas: unirConsecutivas(original.falas) };
  const bs = blocos(r.falas, tamanhoBloco);
  const todos: ExtracaoT = { decisoes: [], acoes: [], riscos: [], perguntas: [] }; const problemas: Problema[] = [];
  for (const b of bs) {
    const e = await extrairDoBloco(llm, r, b.de, b.ate);
    problemas.push(...verificarExtracao(e, r, b.de, b.ate));
    todos.decisoes.push(...e.decisoes); todos.acoes.push(...e.acoes); todos.riscos.push(...e.riscos); todos.perguntas.push(...e.perguntas);
  }
  const acoes = deduplicar(todos.acoes, a => a.descricao).map(a => ({ ...a, prazo: resolverPrazo(a.prazoTexto, r.data), precisaRevisao: !a.responsavel || !resolverPrazo(a.prazoTexto, r.data) }));
  return {
    reuniao: r.id, blocos: bs.length,
    decisoes: deduplicar(todos.decisoes, d => d.texto), acoes,
    riscos: deduplicar(todos.riscos, x => x.texto), perguntas: deduplicar(todos.perguntas, x => x.texto),
    problemas, status: 'rascunho' as const                     // só vira ata após confirmação humana
  };
}
