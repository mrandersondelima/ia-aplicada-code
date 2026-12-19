// src/multi/paralelo.ts
import { rodarAgente, type Agente, type Estado, type Trace } from './base.js';
import { emLote } from '../kit/resiliencia.js';

export interface ResultadoParalelo { sucessos: { agente: string; patch: Partial<Estado> }[]; falhas: { agente: string; erro: string }[]; trace: Trace }

export async function paralelo(agentes: Agente[], estado: Estado, o: { concorrencia?: number; timeoutMs?: number; minimoSucessos?: number } = {}): Promise<ResultadoParalelo & { aceitavel: boolean }> {
  const trace: Trace = []; const ac = new AbortController();
  const timer = o.timeoutMs ? setTimeout(() => ac.abort(), o.timeoutMs) : undefined;
  const resultados = await emLote(agentes, o.concorrencia ?? agentes.length, async a => {
    try { return { ok: true as const, agente: a.nome, patch: await rodarAgente(a, estado, trace, ac.signal) }; }
    catch (e) { return { ok: false as const, agente: a.nome, erro: (e as Error).message }; }          // uma falha não derruba as demais
  });
  if (timer) clearTimeout(timer);
  const sucessos = resultados.filter(r => r.ok).map(r => ({ agente: r.agente, patch: (r as any).patch }));
  const falhas = resultados.filter(r => !r.ok).map(r => ({ agente: r.agente, erro: (r as any).erro }));
  return { sucessos, falhas, trace, aceitavel: sucessos.length >= (o.minimoSucessos ?? agentes.length) };
}

/** Votação por maioria entre respostas textuais normalizadas. Empate => null (escalar para humano ou outro critério). */
export function votar(respostas: string[]): { vencedora: string | null; votos: Record<string, number> } {
  const norm = (s: string) => s.trim().toLowerCase(); const votos: Record<string, number> = {};
  for (const r of respostas) votos[norm(r)] = (votos[norm(r)] ?? 0) + 1;
  const ord = Object.entries(votos).sort((a, b) => b[1] - a[1]);
  if (!ord.length || (ord[1] && ord[1][1] === ord[0][1])) return { vencedora: null, votos };
  return { vencedora: ord[0][0], votos };
}
