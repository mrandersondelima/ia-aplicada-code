// src/fundamentos/gradiente.ts
export function treinar(dados: { x: number; y: number }[], taxa: number, passos: number, w0 = 0) {
  let w = w0; const historico: { passo: number; w: number; perda: number }[] = [];
  for (let p = 0; p <= passos; p++) {
    const perda = dados.reduce((s, d) => s + (w * d.x - d.y) ** 2, 0) / dados.length;
    historico.push({ passo: p, w, perda });
    const grad = dados.reduce((s, d) => s + 2 * (w * d.x - d.y) * d.x, 0) / dados.length;
    w -= taxa * grad;
  }
  return historico;
}
// console.table(treinar([{ x: 1, y: 2 }, { x: 2, y: 4 }], 0.1, 5));
// Esperado: w = 0, 1, 1.5, 1.75, ...; perda = 10, 2.5, 0.625, ...
