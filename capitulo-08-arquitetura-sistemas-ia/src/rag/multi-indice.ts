// src/rag/multi-indice.ts
import * as z from 'zod/v4';
import type { LLM } from '../kit/llm.js';
import type { Filtro, Resultado } from './basico.js';
import { rrf } from './hibrido.js';

export interface Fonte { nome: string; descricao: string; buscar(consulta: string, k: number, filtro?: Filtro): Promise<Resultado[]> }

/** Roteador: o modelo escolhe 1 a 3 fontes; nomes inventados são descartados; em caso de falha, busca em todas. */
export async function escolherFontes(llm: LLM, fontes: Fonte[], pergunta: string): Promise<string[]> {
  const nomes = fontes.map(f => f.nome);
  try {
    const r = await llm.chat([
      { role: 'system', content: `Escolha de 1 a 3 fontes para responder à pergunta.\nFontes:\n${fontes.map(f => `- ${f.nome}: ${f.descricao}`).join('\n')}\nResponda só JSON: {"fontes":["nome"]}` },
      { role: 'user', content: pergunta }
    ], { temperatura: 0 });
    const p = z.object({ fontes: z.array(z.string()).min(1).max(3) }).parse(JSON.parse(r.conteudo));
    const validas = p.fontes.filter(n => nomes.includes(n));
    return validas.length ? validas : nomes;
  } catch { return nomes; }
}

/** Busca nas fontes escolhidas, marca a origem em cada trecho e funde por posição. */
export async function buscaMultiIndice(fontes: Fonte[], escolhidas: string[], consulta: string, k = 4, filtro?: Filtro): Promise<Resultado[]> {
  const alvo = fontes.filter(f => escolhidas.includes(f.nome));
  const listas = await Promise.all(alvo.map(async f =>
    (await f.buscar(consulta, k * 2, filtro)).map(r => ({ ...r, chunk: { ...r.chunk, id: `${f.nome}:${r.chunk.id}`, meta: { ...r.chunk.meta, fonte: f.nome } } }))));
  return rrf(listas, k);
}
