// src/nl2promql.ts
import type { LLM } from './llm.js';

export interface MetricaCatalogo { nome: string; tipo: 'counter' | 'gauge' | 'histogram'; rotulos: string[]; ajuda: string }

export async function perguntarPromQL(llm: LLM, prom: string, catalogo: MetricaCatalogo[], pergunta: string) {
  const r = await llm.chat([
    { role: 'system', content:
      `Você converte perguntas em PromQL. Use SOMENTE estas métricas e rótulos:\n${catalogo.map(m => `- ${m.nome} (${m.tipo}) rótulos: ${m.rotulos.join(', ')} — ${m.ajuda}`).join('\n')}\n` +
      `Regras: rate() só em counters; histogram_quantile exige sum by (le); janelas entre 1m e 1h; não use regex sem âncora no rótulo.\n` +
      `Responda JSON {"promql":"...","explicacao":"..."}.` },
    { role: 'user', content: pergunta }
  ]);
  const { promql, explicacao } = JSON.parse(r.content.match(/\{[\s\S]*\}/)?.[0] ?? '{}') as { promql?: string; explicacao?: string };
  if (!promql) throw new Error('Sem consulta');

  // 1) métricas usadas precisam existir no catálogo
  const nomes = new Set(catalogo.map(m => m.nome));
  const usadas = (promql.match(/[a-zA-Z_:][a-zA-Z0-9_:]*(?=\s*[{\[(]|\s*$|\s*[)+\-*/])/g) ?? [])
    .filter(t => /_(total|bucket|seconds|bytes|count|sum)$|^[a-z]+_[a-z_]+$/.test(t));
  const desconhecidas = usadas.filter(t => !nomes.has(t) && !FUNCOES.has(t) && !ROTULOS.has(t));
  if (desconhecidas.length) throw new Error(`Métricas fora do catálogo: ${[...new Set(desconhecidas)].join(', ')}`);

  // 2) o Prometheus valida a sintaxe de verdade (consulta instantânea, com timeout curto)
  const url = `${prom}/api/v1/query?query=${encodeURIComponent(promql)}&timeout=5s`;
  const resp = await fetch(url, { signal: AbortSignal.timeout(8000) });
  const j: any = await resp.json();
  if (j.status !== 'success') throw new Error(`Prometheus recusou: ${j.error}`);
  return { promql, explicacao, amostra: j.data.result.slice(0, 5) };
}

const FUNCOES = new Set(['rate', 'irate', 'increase', 'sum', 'avg', 'max', 'min', 'topk', 'histogram_quantile', 'avg_over_time', 'max_over_time', 'predict_linear', 'by', 'without']);
const ROTULOS = new Set(['app', 'status', 'route', 'le', 'namespace', 'pod']);
