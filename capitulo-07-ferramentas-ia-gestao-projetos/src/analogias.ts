// src/analogias.ts: itens passados parecidos, com tempos REAIS
export interface Passado { id: string; titulo: string; pontos: number; cicloDias: number; embedding: number[] }
const cos = (a: number[], b: number[]) => { let s = 0, na = 0, nb = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; } return s / (Math.sqrt(na * nb) || 1); };

export function analogias(novo: number[], passados: Passado[], k = 5) {
  const viz = passados.map(p => ({ ...p, similaridade: +cos(novo, p.embedding).toFixed(3) })).sort((a, b) => b.similaridade - a.similaridade).slice(0, k);
  const ciclos = viz.map(v => v.cicloDias).sort((a, b) => a - b);
  return { vizinhos: viz.map(({ embedding, ...r }) => r), cicloMediano: ciclos[Math.floor(ciclos.length / 2)], faixa: [ciclos[0], ciclos.at(-1)] };
}
