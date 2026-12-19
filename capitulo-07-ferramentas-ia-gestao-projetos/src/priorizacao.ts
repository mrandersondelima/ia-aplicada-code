// src/priorizacao.ts
export interface ItemRICE { id: string; titulo: string; alcance: number; impacto: number; confianca: number; esforco: number }
export interface ItemWSJF { id: string; titulo: string; valor: number; criticidade: number; risco: number; tamanho: number }

export const rice = (i: ItemRICE) => i.esforco > 0 ? (i.alcance * i.impacto * i.confianca) / i.esforco : 0;
export const wsjf = (i: ItemWSJF) => i.tamanho > 0 ? (i.valor + i.criticidade + i.risco) / i.tamanho : 0;

export function ordenarPor<T extends { id: string }>(itens: T[], pontuar: (i: T) => number) {
  return itens.map(i => ({ item: i, pontos: +pontuar(i).toFixed(2) })).sort((a, b) => b.pontos - a.pontos || a.item.id.localeCompare(b.item.id));   // desempate estável por id
}

/** Valida premissas antes de calcular: evita números absurdos e lacunas. */
export function validarRICE(i: ItemRICE): string[] {
  const e: string[] = [];
  if (i.confianca <= 0 || i.confianca > 1) e.push('confiança deve estar entre 0 e 1');
  if (![0.25, 0.5, 1, 2, 3].includes(i.impacto) && (i.impacto < 0 || i.impacto > 10)) e.push('impacto fora da escala');
  if (i.esforco <= 0) e.push('esforço deve ser positivo');
  if (i.alcance < 0) e.push('alcance não pode ser negativo');
  return e;
}
