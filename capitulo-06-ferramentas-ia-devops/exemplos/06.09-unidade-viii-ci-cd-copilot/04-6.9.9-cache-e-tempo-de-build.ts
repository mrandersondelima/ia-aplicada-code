export function gargalosDoPipeline(execucoes: { job: string; segundos: number; cacheHit?: boolean }[]) {
  const por = new Map<string, number[]>();
  for (const e of execucoes) por.set(e.job, [...(por.get(e.job) ?? []), e.segundos]);
  const p = (v: number[], q: number) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(q * v.length))];
  return [...por].map(([job, v]) => ({ job, p50: p(v, 0.5), p95: p(v, 0.95), n: v.length, variabilidade: +(p(v, 0.95) / Math.max(1, p(v, 0.5))).toFixed(2) }))
    .sort((a, b) => b.p50 - a.p50);
}
