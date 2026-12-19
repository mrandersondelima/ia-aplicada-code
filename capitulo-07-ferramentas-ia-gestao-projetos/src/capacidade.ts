// src/capacidade.ts
export interface Pessoa { nome: string; percentual: number; ausenciasDias: number; papel: string }

export function capacidadeSprint(equipe: Pessoa[], diasUteis: number, fatorFoco = 0.7) {
  const porPessoa = equipe.map(p => ({ nome: p.nome, papel: p.papel, disponiveis: Math.max(0, diasUteis * p.percentual - p.ausenciasDias) }));
  const disponiveis = porPessoa.reduce((s, p) => s + p.disponiveis, 0);
  return { porPessoa, disponiveis: +disponiveis.toFixed(1), planejavel: +(disponiveis * fatorFoco).toFixed(1) };
}

/** Previsão de velocidade ajustada pela capacidade relativa à média histórica. */
export function velocidadeEsperada(historico: number[], capacidadeAtual: number, capacidadeMediaHistorica: number) {
  const media = historico.reduce((s, v) => s + v, 0) / historico.length;
  return +(media * (capacidadeAtual / capacidadeMediaHistorica)).toFixed(1);
}
