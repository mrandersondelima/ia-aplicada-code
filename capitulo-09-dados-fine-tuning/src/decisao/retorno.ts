// src/decisao/retorno.ts
export interface PerfilDeCusto { tokensEntrada: number; tokensSaida: number; entradaUSDporM: number; saidaUSDporM: number }
export const custoPorRequisicao = (c: PerfilDeCusto) => (c.tokensEntrada * c.entradaUSDporM + c.tokensSaida * c.saidaUSDporM) / 1_000_000;

export function analiseDeRetorno(atual: PerfilDeCusto, ajustado: PerfilDeCusto, volumeMensal: number, investimentoUSD: number) {
  const difPorReq = custoPorRequisicao(atual) - custoPorRequisicao(ajustado);
  const economiaMensalUSD = difPorReq * volumeMensal;
  return {
    custoAtualMensalUSD: custoPorRequisicao(atual) * volumeMensal,
    custoAjustadoMensalUSD: custoPorRequisicao(ajustado) * volumeMensal,
    economiaMensalUSD,
    mesesParaRetorno: economiaMensalUSD > 0 ? investimentoUSD / economiaMensalUSD : Infinity,
    /** Volume mensal necessário para recuperar o investimento em 12 meses. */
    volumeParaRetornoEm12Meses: difPorReq > 0 ? investimentoUSD / 12 / difPorReq : Infinity
  };
}
// const atual = { tokensEntrada: 2000, tokensSaida: 80, entradaUSDporM: 3, saidaUSDporM: 15 };
// const ajustado = { tokensEntrada: 250, tokensSaida: 80, entradaUSDporM: 0.3, saidaUSDporM: 1.2 };
// analiseDeRetorno(atual, ajustado, 1_000_000, 6050) -> economia 7029/mês, retorno ~0,86 mês, volume de equilíbrio ~71.700/mês
