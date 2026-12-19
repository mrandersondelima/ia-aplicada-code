// src/custos/tco.ts
export interface PrecoModelo { entradaPorMilhao: number; saidaPorMilhao: number }

export function custoTokens(p: PrecoModelo, tokensEntrada: number, tokensSaida: number): number {
  if (tokensEntrada < 0 || tokensSaida < 0) throw new Error('Tokens não podem ser negativos');
  return (tokensEntrada / 1_000_000) * p.entradaPorMilhao + (tokensSaida / 1_000_000) * p.saidaPorMilhao;
}

export interface Perfil { conversas: number; tokensEntradaMedio: number; tokensSaidaMedio: number }

export function custoMensalModelo(p: PrecoModelo, perfil: Perfil): number {
  return custoTokens(p, perfil.conversas * perfil.tokensEntradaMedio, perfil.conversas * perfil.tokensSaidaMedio);
}

/** Custo com escalonamento: `fracaoPequeno` das conversas vai ao modelo pequeno. */
export function custoComTiering(pequeno: PrecoModelo, grande: PrecoModelo, perfil: Perfil, fracaoPequeno: number): number {
  if (fracaoPequeno < 0 || fracaoPequeno > 1) throw new Error('fracaoPequeno deve estar entre 0 e 1');
  return fracaoPequeno * custoMensalModelo(pequeno, perfil) + (1 - fracaoPequeno) * custoMensalModelo(grande, perfil);
}

export interface LinhaCusto { nome: string; usdPorMes: number }
export const totalMensal = (linhas: LinhaCusto[]) => linhas.reduce((s, l) => s + l.usdPorMes, 0);

export function participacao(linhas: LinhaCusto[], nome: string): number {
  const total = totalMensal(linhas);
  const l = linhas.find(x => x.nome === nome);
  if (!l) throw new Error(`Linha não encontrada: ${nome}`);
  return total === 0 ? 0 : l.usdPorMes / total;
}

export const retornoSobreInvestimento = (beneficio: number, custo: number): number => {
  if (custo <= 0) throw new Error('Custo deve ser positivo');
  return (beneficio - custo) / custo;
};

/** Meses para recuperar o investimento inicial; Infinity se o líquido mensal não for positivo. */
export function payback(investimentoInicial: number, liquidoMensal: number): number {
  return liquidoMensal <= 0 ? Infinity : investimentoInicial / liquidoMensal;
}

export const custoEsperadoDeRisco = (probabilidadeMensal: number, impacto: number) => probabilidadeMensal * impacto;

/** Taxa mínima de resolução (0 a 1) para o beneficio cobrir o custo. Pode passar de 1: inviavel. */
export function taxaDeEquilibrio(custoTotalMensal: number, conversas: number, valorPorConversa: number): number {
  const maximo = conversas * valorPorConversa;
  if (maximo <= 0) throw new Error('Benefício máximo deve ser positivo');
  return custoTotalMensal / maximo;
}
