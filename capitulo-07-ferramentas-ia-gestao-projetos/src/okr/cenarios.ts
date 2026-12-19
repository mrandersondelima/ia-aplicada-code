// src/okr/cenarios.ts
import { selecionar, type Iniciativa, type Pesos } from './portfolio.js';

export function compararCenarios(inis: Iniciativa[], base: Pesos, alternativo: Pesos, orcamento: number, pessoas: number) {
  const a = selecionar(inis, base, orcamento, pessoas), b = selecionar(inis, alternativo, orcamento, pessoas);
  const A = new Set(a.escolhidas.map(x => x.id)), B = new Set(b.escolhidas.map(x => x.id));
  return { entram: [...B].filter(x => !A.has(x)), saem: [...A].filter(x => !B.has(x)), mantem: [...A].filter(x => B.has(x)), gastoBase: a.gasto, gastoAlt: b.gasto };
}
