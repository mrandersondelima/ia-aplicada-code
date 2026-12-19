// src/padroes/decisao.ts
export interface Alternativa {
  nome: string;
  custoPorRequisicaoUSD: number;       // infraestrutura, tokens
  custoFixoMensalUSD: number;          // desenvolvimento amortizado, manutenção, avaliação
  taxaErro: number;                    // 0..1, medida num conjunto de avaliação
  custoPorErroUSD: number;             // retrabalho, reembolso, perda de cliente
  latenciaP95Ms: number;
}

export function custoMensal(a: Alternativa, requisicoesPorMes: number) {
  const operacao = a.custoPorRequisicaoUSD * requisicoesPorMes;
  const erros = a.taxaErro * requisicoesPorMes * a.custoPorErroUSD;
  return { operacao: +operacao.toFixed(2), fixo: a.custoFixoMensalUSD, erros: +erros.toFixed(2), total: +(operacao + a.custoFixoMensalUSD + erros).toFixed(2) };
}

/** Volume a partir do qual A fica mais barata que B (null se nunca ou sempre). */
export function pontoDeEquilibrio(a: Alternativa, b: Alternativa): number | null {
  const varA = a.custoPorRequisicaoUSD + a.taxaErro * a.custoPorErroUSD, varB = b.custoPorRequisicaoUSD + b.taxaErro * b.custoPorErroUSD;
  const dv = varA - varB, df = b.custoFixoMensalUSD - a.custoFixoMensalUSD;     // A < B  <=>  varA*N + fixoA < varB*N + fixoB
  if (dv >= 0) return null;                  // se A não tem custo variável menor, ela nunca fica mais barata "a partir de" um volume
  const n = df / dv;
  return n > 0 ? Math.ceil(n) : null;
}
