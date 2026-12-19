// src/fundamentos/custo-treino.ts
export const tokensDeTreino = (tokensPorExemplo: number[], epocas: number) => tokensPorExemplo.reduce((s, t) => s + t, 0) * epocas;
export const custoDeTreinoUSD = (tokens: number, usdPorMilhao: number) => (tokens / 1_000_000) * usdPorMilhao;
export const passos = (n: number, lote: number, epocas: number) => Math.ceil(n / lote) * epocas;
// custoDeTreinoUSD(tokensDeTreino(Array(1000).fill(500), 3), 8) === 12
// passos(1000, 8, 3) === 375
