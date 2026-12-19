// src/explicabilidade/permutacao.ts
import { mulberry32 } from '../util/rng.js';

export interface ImportanciaAtributo { atributo: number; queda: number }

/** `predizer` recebe uma matriz (linhas = exemplos) e devolve uma previsão por linha. `metrica(y, previsto)`: quanto maior, melhor. */
export function importanciaPorPermutacao(
  predizer: (X: number[][]) => number[], X: number[][], y: number[],
  metrica: (y: number[], previsto: number[]) => number, repeticoes = 10, semente = 1
): { base: number; importancias: ImportanciaAtributo[] } {
  if (X.length === 0 || X.length !== y.length) throw new Error('X e y devem ter o mesmo tamanho, não vazio');
  const rng = mulberry32(semente);
  const base = metrica(y, predizer(X));
  const d = X[0].length, importancias: ImportanciaAtributo[] = [];
  for (let j = 0; j < d; j++) {
    let soma = 0;
    for (let r = 0; r < repeticoes; r++) {
      const col = X.map(l => l[j]);
      for (let i = col.length - 1; i > 0; i--) { const k = Math.floor(rng() * (i + 1)); [col[i], col[k]] = [col[k], col[i]]; }
      const Xp = X.map((l, i) => { const c = [...l]; c[j] = col[i]; return c; });
      soma += base - metrica(y, predizer(Xp));
    }
    importancias.push({ atributo: j, queda: soma / repeticoes });
  }
  return { base, importancias: importancias.sort((a, b) => b.queda - a.queda) };
}
