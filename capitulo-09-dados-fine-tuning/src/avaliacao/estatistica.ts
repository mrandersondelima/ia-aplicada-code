// src/avaliacao/estatistica.ts
export function mulberry32(semente: number) {
  let a = semente | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function wilson(sucessos: number, n: number, z = 1.96): [number, number] {
  if (n === 0) return [0, 1];
  const p = sucessos / n, z2 = z * z, d = 1 + z2 / n;
  const centro = (p + z2 / (2 * n)) / d;
  const meia = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / d;
  return [Math.max(0, centro - meia), Math.min(1, centro + meia)];
}

/** `a` e `b` são vetores de 0/1 (ou notas) dos MESMOS itens, na mesma ordem. Diferença = média de b menos média de a. */
export function bootstrapPareado(a: number[], b: number[], reps = 10_000, semente = 1) {
  if (a.length !== b.length || a.length === 0) throw new Error('Vetores devem ter o mesmo tamanho, não vazio');
  const n = a.length, rng = mulberry32(semente), d = a.map((x, i) => b[i] - x);
  const media = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  const medias: number[] = [];
  for (let r = 0; r < reps; r++) { let s = 0; for (let i = 0; i < n; i++) s += d[Math.floor(rng() * n)]; medias.push(s / n); }
  medias.sort((x, y) => x - y);
  const ic95: [number, number] = [medias[Math.floor(0.025 * reps)], medias[Math.ceil(0.975 * reps) - 1]];
  return { diferenca: media(d), ic95 };
}

function logComb(n: number, k: number): number {
  let s = 0;
  for (let i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i);
  return s;
}

/** Teste de McNemar exato (bilateral). b: só a base acertou. c: só o candidato acertou. */
export function mcnemarExato(b: number, c: number): number {
  const n = b + c;
  if (n === 0) return 1;
  const k = Math.min(b, c);
  let p = 0;
  for (let i = 0; i <= k; i++) p += Math.exp(logComb(n, i) - n * Math.LN2);
  return Math.min(1, 2 * p);
}

export function discordancias(base: number[], cand: number[]) {
  let b = 0, c = 0;
  base.forEach((x, i) => { if (x === 1 && cand[i] === 0) b++; else if (x === 0 && cand[i] === 1) c++; });
  return { b, c };
}

export function tamanhoPorGrupo(p1: number, p2: number, zAlfa = 1.96, zBeta = 0.84): number {
  if (p1 === p2) throw new Error('Taxas iguais: tamanho indefinido');
  return Math.ceil(((zAlfa + zBeta) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2))) / (p1 - p2) ** 2);
}
