// src/correlacao.ts: correlação de Pearson com defasagens
const pearson = (a: number[], b: number[]) => {
  const n = Math.min(a.length, b.length); if (n < 5) return 0;
  const ma = a.slice(0, n).reduce((s, v) => s + v, 0) / n, mb = b.slice(0, n).reduce((s, v) => s + v, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return num / (Math.sqrt(da * db) || 1);
};

export function correlacionar(alvo: number[], candidatas: Record<string, number[]>, maxDefasagem = 5) {
  const res: { metrica: string; r: number; defasagem: number }[] = [];
  for (const [nome, serie] of Object.entries(candidatas)) {
    let melhor = { r: 0, defasagem: 0 };
    for (let d = -maxDefasagem; d <= maxDefasagem; d++) {
      const a = d >= 0 ? alvo.slice(d) : alvo, b = d >= 0 ? serie : serie.slice(-d);
      const r = pearson(a, b); if (Math.abs(r) > Math.abs(melhor.r)) melhor = { r: +r.toFixed(2), defasagem: d };
    }
    res.push({ metrica: nome, ...melhor });
  }
  return res.sort((x, y) => Math.abs(y.r) - Math.abs(x.r)).slice(0, 5);
}
