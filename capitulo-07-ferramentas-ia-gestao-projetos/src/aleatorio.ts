// src/aleatorio.ts
/** Mulberry32: gerador pequeno e rápido, determinístico para uma semente. Não serve para criptografia. */
export function criarRNG(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;      // [0, 1)
  };
}

export function percentil(ordenado: number[], p: number): number {
  if (!ordenado.length) return NaN;
  const i = Math.min(ordenado.length - 1, Math.max(0, Math.ceil(p * ordenado.length) - 1));
  return ordenado[i];
}

/** Distribuição triangular(min, moda, max) por transformação inversa. */
export function triangular(rng: () => number, min: number, moda: number, max: number): number {
  if (max === min) return min;
  const u = rng(), f = (moda - min) / (max - min);
  return u < f ? min + Math.sqrt(u * (max - min) * (moda - min)) : max - Math.sqrt((1 - u) * (max - min) * (max - moda));
}
