// src/detector.ts
const mediana = (v: number[]) => { const s = [...v].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Escore robusto: |x - mediana| / (1,4826 * MAD). Valores acima de ~4 são candidatos fortes. */
export function escoreRobusto(janela: number[], x: number) {
  const med = mediana(janela);
  const mad = mediana(janela.map(v => Math.abs(v - med))) || 1e-9;
  return Math.abs(x - med) / (1.4826 * mad);
}

/** Baseline sazonal: compara o valor atual com valores da mesma posição em ciclos anteriores. */
export function escoreSazonal(serie: number[], periodo: number, ciclos = 4) {
  const i = serie.length - 1; const ref: number[] = [];
  for (let c = 1; c <= ciclos; c++) { const j = i - c * periodo; if (j >= 0) ref.push(serie[j]); }
  if (ref.length < 2) return 0;
  return escoreRobusto(ref, serie[i]);
}

export interface Anomalia { indice: number; valor: number; escore: number }
export function detectar(serie: number[], opts = { janela: 60, limite: 4, minSeguidos: 3 }): Anomalia[] {
  const out: Anomalia[] = []; let seguidos = 0;
  for (let i = opts.janela; i < serie.length; i++) {
    const e = escoreRobusto(serie.slice(i - opts.janela, i), serie[i]);
    seguidos = e > opts.limite ? seguidos + 1 : 0;
    if (seguidos >= opts.minSeguidos) out.push({ indice: i, valor: serie[i], escore: +e.toFixed(1) });   // exige persistência para evitar ruído
  }
  return out;
}
