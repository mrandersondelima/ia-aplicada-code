// src/okr/checkin.ts
export interface Checkin { krId: string; em: string; valor: number; confianca: number; nota?: string }

/** Previsão linear simples até o fim do ciclo, a partir dos check-ins (mínimos quadrados sobre (dias, valor)). */
export function preverValorFinal(checkins: Checkin[], inicioCiclo: string, fimCiclo: string): { previsto: number; r2: number } | null {
  if (checkins.length < 3) return null;                              // dados insuficientes
  const t0 = new Date(inicioCiclo).getTime(), dia = 86_400_000;
  const pts = checkins.map(c => ({ x: (new Date(c.em).getTime() - t0) / dia, y: c.valor }));
  const n = pts.length, sx = pts.reduce((s, p) => s + p.x, 0), sy = pts.reduce((s, p) => s + p.y, 0);
  const sxx = pts.reduce((s, p) => s + p.x * p.x, 0), sxy = pts.reduce((s, p) => s + p.x * p.y, 0);
  const den = n * sxx - sx * sx; if (den === 0) return null;
  const b = (n * sxy - sx * sy) / den, a = (sy - b * sx) / n;
  const media = sy / n, sst = pts.reduce((s, p) => s + (p.y - media) ** 2, 0), sse = pts.reduce((s, p) => s + (p.y - (a + b * p.x)) ** 2, 0);
  const xFim = (new Date(fimCiclo).getTime() - t0) / dia;
  return { previsto: +(a + b * xFim).toFixed(2), r2: sst === 0 ? 1 : +(1 - sse / sst).toFixed(2) };
}
