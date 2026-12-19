// src/avaliacao/ab.ts
import { createHash } from 'node:crypto';

/** Atribuição estável: o mesmo identificador cai sempre no mesmo grupo. `percentualCandidato` entre 0 e 100. */
export function grupoDoUsuario(idUsuario: string, experimento: string, percentualCandidato: number): 'candidato' | 'base' {
  const h = createHash('sha256').update(`${experimento}:${idUsuario}`).digest();
  const x = h.readUInt32BE(0) / 0x1_0000_0000;      // uniforme em [0, 1)
  return x * 100 < percentualCandidato ? 'candidato' : 'base';
}

/** Estatística qui-quadrado (1 grau de liberdade) para a proporção observada contra a planejada. Acima de 3,84 (5%) indica divisão suspeita; para detecção de SRM, costuma-se usar limiares bem mais rígidos. */
export function qui2Divisao(nBase: number, nCand: number, propCandPlanejada: number): number {
  const n = nBase + nCand, eC = n * propCandPlanejada, eB = n * (1 - propCandPlanejada);
  return (nCand - eC) ** 2 / eC + (nBase - eB) ** 2 / eB;
}
