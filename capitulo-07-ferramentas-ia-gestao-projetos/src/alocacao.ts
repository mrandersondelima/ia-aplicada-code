// src/alocacao.ts
export interface Alocacao { pessoa: string; atividade: string; inicio: number; fim: number; percentual: number }   // dias, [inicio, fim)

export function sobrecargas(aloc: Alocacao[], limite = 1.0) {
  const eventos = new Map<string, Map<number, number>>();
  for (const a of aloc) for (let d = a.inicio; d < a.fim; d++) {
    const m = eventos.get(a.pessoa) ?? new Map<number, number>(); m.set(d, (m.get(d) ?? 0) + a.percentual); eventos.set(a.pessoa, m);
  }
  const out: { pessoa: string; dia: number; carga: number }[] = [];
  for (const [pessoa, m] of eventos) for (const [dia, carga] of m) if (carga > limite + 1e-9) out.push({ pessoa, dia, carga: +carga.toFixed(2) });
  return out.sort((a, b) => a.pessoa.localeCompare(b.pessoa) || a.dia - b.dia);
}

/** Agrupa dias consecutivos de sobrecarga em períodos para uma leitura mais clara. */
export function periodosDeSobrecarga(s: ReturnType<typeof sobrecargas>) {
  const out: { pessoa: string; de: number; ate: number; cargaMax: number }[] = [];
  for (const x of s) { const u = out.at(-1); if (u && u.pessoa === x.pessoa && x.dia === u.ate + 1) { u.ate = x.dia; u.cargaMax = Math.max(u.cargaMax, x.carga); } else out.push({ pessoa: x.pessoa, de: x.dia, ate: x.dia, cargaMax: x.carga }); }
  return out;
}
