// src/verificacao-pos-deploy.ts
export interface Medida { taxa5xx: number; p95s: number }
export interface Limites { maxTaxa5xx: number; maxRazaoP95: number; janelaMin: number; amostras: number }

export async function verificarDeploy(
  ler: () => Promise<{ nova: Medida; base: Medida }>,                 // versão nova vs. linha de base (versão anterior ou período equivalente)
  l: Limites, dormir: (ms: number) => Promise<void>
): Promise<{ decisao: 'promover' | 'reverter'; motivo: string }> {
  const intervalo = (l.janelaMin * 60_000) / l.amostras;
  for (let i = 0; i < l.amostras; i++) {
    const { nova, base } = await ler();
    if (nova.taxa5xx > l.maxTaxa5xx) return { decisao: 'reverter', motivo: `5xx ${(nova.taxa5xx * 100).toFixed(2)}% acima do limite ${(l.maxTaxa5xx * 100).toFixed(2)}%` };
    if (base.p95s > 0 && nova.p95s / base.p95s > l.maxRazaoP95) return { decisao: 'reverter', motivo: `p95 ${(nova.p95s / base.p95s).toFixed(2)}× a linha de base` };
    await dormir(intervalo);
  }
  return { decisao: 'promover', motivo: `Sem violações em ${l.janelaMin} min` };
}
