// src/lora/quantizacao.ts
/** Quantização absmax simétrica de um vetor com `bits` bits (inteiros de -(2^(b-1)-1) a 2^(b-1)-1). */
export function quantizarAbsmax(w: number[], bits: number) {
  const nivel = 2 ** (bits - 1) - 1;
  const maximo = Math.max(...w.map(Math.abs));
  if (maximo === 0) return { q: w.map(() => 0), escala: 1, restaurado: w.map(() => 0), erroMax: 0 };
  const escala = nivel / maximo;
  const q = w.map(x => Math.round(x * escala));
  const restaurado = q.map(v => v / escala);
  const erroMax = Math.max(...w.map((x, i) => Math.abs(x - restaurado[i])));
  return { q, escala, restaurado, erroMax };
}
// quantizarAbsmax([0.1, -0.5, 0.25, 0.9], 4) -> q = [1, -4, 2, 7], escala ~ 7.78, erroMax ~ 0.029
