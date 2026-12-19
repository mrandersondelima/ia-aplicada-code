// src/lora/demo.ts
type Mat = number[][];
const zeros = (n: number, m: number): Mat => Array.from({ length: n }, () => Array(m).fill(0));
const matVec = (M: Mat, v: number[]) => M.map(l => l.reduce((s, x, j) => s + x * v[j], 0));
const transpor = (M: Mat): Mat => M[0].map((_, j) => M.map(l => l[j]));
const somar = (a: number[], b: number[]) => a.map((x, i) => x + b[i]);

function mulberry32(semente: number) { let a = semente | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export interface Amostra { x: number[]; y: number[] }

export function treinarLoRA(W: Mat, dados: Amostra[], r: number, alpha: number, taxa: number, passos: number, semente = 1) {
  const d = W.length, k = W[0].length, escala = alpha / r, rng = mulberry32(semente);
  const A: Mat = Array.from({ length: r }, () => Array.from({ length: k }, () => (rng() - 0.5) * 0.2));   // pequeno e aleatório
  const B: Mat = zeros(d, r);                                                                              // zero: ΔW inicial = 0
  const perdas: number[] = [];
  for (let p = 0; p <= passos; p++) {
    const gA = zeros(r, k), gB = zeros(d, r); let perda = 0;
    for (const { x, y } of dados) {
      const z = matVec(A, x);                                        // A·x  (r)
      const pred = somar(matVec(W, x), matVec(B, z).map(v => escala * v));
      const e = pred.map((v, i) => v - y[i]);                        // erro (d)
      perda += e.reduce((s, v) => s + v * v, 0);
      const Bte = matVec(transpor(B), e);                            // Bᵀ·e (r)
      for (let i = 0; i < d; i++) for (let j = 0; j < r; j++) gB[i][j] += 2 * escala * e[i] * z[j];
      for (let i = 0; i < r; i++) for (let j = 0; j < k; j++) gA[i][j] += 2 * escala * Bte[i] * x[j];
    }
    perdas.push(perda / dados.length);
    if (p === passos) break;
    const n = dados.length;
    for (let i = 0; i < d; i++) for (let j = 0; j < r; j++) B[i][j] -= taxa * gB[i][j] / n;     // W NUNCA é atualizada
    for (let i = 0; i < r; i++) for (let j = 0; j < k; j++) A[i][j] -= taxa * gA[i][j] / n;
  }
  const deltaW: Mat = Array.from({ length: d }, (_, i) => Array.from({ length: k }, (_, j) => escala * B[i].reduce((s, b, t) => s + b * A[t][j], 0)));
  return { A, B, deltaW, perdas };
}

// Uso: W = identidade; alvo W* = W + [[0.5,-1],[1,-2]] (posto 1)
// const W = [[1,0],[0,1]], alvo = [[1.5,-1],[1,-1]];
// const dados = [[1,0],[0,1],[1,1],[1,-1]].map(x => ({ x, y: matVec(alvo, x) }));
// const r1 = treinarLoRA(W, dados, 1, 1, 0.05, 3000);   // esperado: perda final próxima de 0 e deltaW ≈ [[0.5,-1],[1,-2]]
// const alvo2 = [[2,1],[0,3]];                          // W* - W tem posto 2
// r=1 estaciona acima de zero; r=2 chega perto de zero
