// src/detector-servico.ts   (npm i express prom-client)
import express from 'express';
import client from 'prom-client';
import { detectar, escoreRobusto } from './detector.js';

const escore = new client.Gauge({ name: 'anomalia_escore', help: 'Escore robusto atual', labelNames: ['metrica'] });
const ativa  = new client.Gauge({ name: 'anomalia_ativa',  help: '1 se há anomalia persistente', labelNames: ['metrica'] });

const ALVOS: Record<string, string> = {
  taxa_5xx: 'sum(rate(http_requests_total{app="api",status=~"5.."}[2m])) / sum(rate(http_requests_total{app="api"}[2m]))',
  latencia_p95: 'histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket{app="api"}[2m])))'
};

async function serie(prom: string, expr: string, horas = 3, passo = 60): Promise<number[]> {
  const fim = Math.floor(Date.now() / 1000), ini = fim - horas * 3600;
  const u = `${prom}/api/v1/query_range?query=${encodeURIComponent(expr)}&start=${ini}&end=${fim}&step=${passo}`;
  const j: any = await (await fetch(u, { signal: AbortSignal.timeout(10_000) })).json();
  if (j.status !== 'success') throw new Error(j.error);
  return (j.data.result[0]?.values ?? []).map((p: [number, string]) => Number(p[1])).filter(Number.isFinite);
}

export async function ciclo(prom: string) {
  for (const [nome, expr] of Object.entries(ALVOS)) {
    try {
      const s = await serie(prom, expr);
      if (s.length < 70) continue;                                  // pouco histórico: não decide
      escore.set({ metrica: nome }, escoreRobusto(s.slice(-61, -1), s.at(-1)!));
      ativa.set({ metrica: nome }, detectar(s.slice(-10), { janela: 5, limite: 4, minSeguidos: 3 }).length ? 1 : 0);
    } catch (e) { console.error(JSON.stringify({ evento: 'falha-detector', metrica: nome, erro: (e as Error).message })); }
  }
}

const app = express();
app.get('/metrics', async (_q, r) => { r.type(client.register.contentType).send(await client.register.metrics()); });
if (process.env.PROMETHEUS_URL) { setInterval(() => ciclo(process.env.PROMETHEUS_URL!), 30_000); app.listen(9102); }
