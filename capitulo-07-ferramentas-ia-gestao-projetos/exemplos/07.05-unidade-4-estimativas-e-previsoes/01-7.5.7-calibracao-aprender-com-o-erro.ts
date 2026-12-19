export function calibracao(hist: { estimado: number; real: number; otimista?: number; pessimista?: number }[]) {
  const razoes = hist.filter(h => h.estimado > 0).map(h => h.real / h.estimado).sort((a, b) => a - b);
  const comFaixa = hist.filter(h => h.otimista !== undefined && h.pessimista !== undefined);
  const dentro = comFaixa.filter(h => h.real >= h.otimista! && h.real <= h.pessimista!).length;
  return {
    n: razoes.length,
    razaoMediana: razoes.length ? +razoes[Math.floor(razoes.length / 2)].toFixed(2) : null,
    razaoP85: razoes.length ? +razoes[Math.min(razoes.length - 1, Math.ceil(0.85 * razoes.length) - 1)].toFixed(2) : null,
    coberturaFaixa: comFaixa.length ? +(dentro / comFaixa.length).toFixed(2) : null
  };
}
