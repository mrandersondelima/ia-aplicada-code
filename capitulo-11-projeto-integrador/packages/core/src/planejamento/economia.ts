// packages/core/src/planejamento/economia.ts
export interface Plano { precoMensal: number; perguntas: number; paginas: number }
export interface Premissas {
  tokensEntradaPergunta: number; tokensSaidaPergunta: number;
  precoEntradaPorMilhao: number; precoSaidaPorMilhao: number; precoEmbeddingPorMilhao: number;
  tokensPorPagina: number; taxaPagamento: number; suporteUsd: number;
  custoFixoPlataforma: number; inquilinosAtivos: number;
}

export function custoPorPergunta(p: Premissas): number {
  return (p.tokensEntradaPergunta / 1e6) * p.precoEntradaPorMilhao + (p.tokensSaidaPergunta / 1e6) * p.precoSaidaPorMilhao;
}

export function economiaPorInquilino(plano: Plano, p: Premissas) {
  if (p.inquilinosAtivos <= 0) throw new Error('inquilinosAtivos deve ser positivo');
  const perguntas = plano.perguntas * custoPorPergunta(p);
  const indexacao = (plano.paginas * p.tokensPorPagina / 1e6) * p.precoEmbeddingPorMilhao;
  const pagamento = plano.precoMensal * p.taxaPagamento;
  const custoVariavel = perguntas + indexacao + pagamento + p.suporteUsd;
  const contribuicao = plano.precoMensal - custoVariavel;
  const fixoRateado = p.custoFixoPlataforma / p.inquilinosAtivos;
  const margem = contribuicao - fixoRateado;
  return { custoVariavel, contribuicao, fixoRateado, margem, margemPercentual: margem / plano.precoMensal };
}

export function inquilinosParaEquilibrio(contribuicao: number, custoFixo: number): number {
  if (contribuicao <= 0) return Infinity;
  return Math.ceil(custoFixo / contribuicao);
}

export const ltv = (contribuicaoMensal: number, churnMensal: number) => {
  if (churnMensal <= 0) throw new Error('churn deve ser positivo');
  return contribuicaoMensal / churnMensal;
};
