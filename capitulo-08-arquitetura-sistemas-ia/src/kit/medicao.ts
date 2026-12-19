// src/kit/medicao.ts
export const percentil = (v: number[], p: number) => { if (!v.length) return NaN; const s = [...v].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))]; };

export function resumir(latencias: number[], custos: number[], erros = 0) {
  const n = latencias.length + erros;
  return { chamadas: n, erros, taxaErro: n ? +(erros / n).toFixed(3) : 0, p50: percentil(latencias, 0.5), p95: percentil(latencias, 0.95), p99: percentil(latencias, 0.99), custoTotalUSD: +custos.reduce((a, b) => a + b, 0).toFixed(4), custoMedioUSD: custos.length ? +(custos.reduce((a, b) => a + b, 0) / custos.length).toFixed(5) : 0 };
}
