// src/custos/finops.ts
export interface GastoDia { dia: string; sistema: string; usd: number }

const mediana = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b), n = s.length;
  return n === 0 ? 0 : n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
};

/** Alerta se o gasto do último dia passar `fator` vezes a mediana dos dias anteriores (mínimo de 7 dias de histórico). */
export function anomaliaDeGasto(historico: GastoDia[], sistema: string, fator = 2.5): { anomalia: boolean; ultimo: number; mediana: number } | null {
  const dias = historico.filter(g => g.sistema === sistema).sort((a, b) => a.dia.localeCompare(b.dia));
  if (dias.length < 8) return null;
  const ultimo = dias[dias.length - 1].usd;
  const base = mediana(dias.slice(0, -1).map(g => g.usd));
  return { anomalia: base > 0 && ultimo > fator * base, ultimo, mediana: base };
}

export const custoUnitario = (gastoTotal: number, unidades: number): number => {
  if (unidades <= 0) throw new Error('Unidades devem ser positivas');
  return gastoTotal / unidades;
};

/** Projeção simples: volume cresce `crescimentoMensal` (0,1 = 10%) ao mês; custo unitário constante. */
export function projetar(volumeAtual: number, custoUnit: number, crescimentoMensal: number, meses: number): number[] {
  const r: number[] = [];
  let v = volumeAtual;
  for (let m = 1; m <= meses; m++) { v *= 1 + crescimentoMensal; r.push(v * custoUnit); }
  return r;
}
