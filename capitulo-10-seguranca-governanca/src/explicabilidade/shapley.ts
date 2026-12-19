// src/explicabilidade/shapley.ts
/** Valores de Shapley exatos (use apenas com poucos atributos). `f` recebe quais atributos estão “presentes” (os ausentes assumem a referência). */
export function shapleyExato(f: (presentes: boolean[]) => number, d: number): number[] {
  if (d < 1 || d > 10) throw new Error('Shapley exato só para 1 a 10 atributos');
  const cache = new Map<number, number>();
  const v = (mask: number) => {
    let r = cache.get(mask);
    if (r === undefined) { r = f(Array.from({ length: d }, (_, i) => ((mask >> i) & 1) === 1)); cache.set(mask, r); }
    return r;
  };
  const fat: number[] = [1];
  for (let i = 1; i <= d; i++) fat.push(fat[i - 1] * i);
  const popcount = (m: number) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
  const phi = new Array<number>(d).fill(0);
  for (let i = 0; i < d; i++) {
    for (let mask = 0; mask < 1 << d; mask++) {
      if ((mask >> i) & 1) continue;
      const s = popcount(mask);
      phi[i] += ((fat[s] * fat[d - s - 1]) / fat[d]) * (v(mask | (1 << i)) - v(mask));
    }
  }
  return phi;
}

/** Shapley de um modelo para uma instância, com atributos ausentes substituídos pelos valores de referência. */
export function shapleyDeModelo(modelo: (x: number[]) => number, x: number[], referencia: number[]): number[] {
  return shapleyExato(presentes => modelo(x.map((v, i) => (presentes[i] ? v : referencia[i]))), x.length);
}
// shapleyDeModelo(x => 10*x[0] + 10*x[1] + 20*x[0]*x[1], [1, 1], [0, 0])  ->  [20, 20]
