// src/reuniao/tipos.ts
export interface Fala { inicioSeg: number; falante: string; texto: string }
export interface Reuniao { id: string; titulo: string; data: string; participantes: string[]; falas: Fala[] }

export const hhmmss = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60); return [h, m, x].map(n => String(n).padStart(2, '0')).join(':'); };

/** Converte a transcrição em texto numerado, que facilita citar "fala 12". */
export function paraTexto(falas: Fala[], de = 0, ate = falas.length) {
  return falas.slice(de, ate).map((f, i) => `[${de + i}] ${hhmmss(f.inicioSeg)} ${f.falante}: ${f.texto}`).join('\n');
}

/** Junta falas consecutivas do mesmo falante (transcrições costumam fragmentar). */
export function unirConsecutivas(falas: Fala[]): Fala[] {
  const out: Fala[] = [];
  for (const f of falas) {
    const ult = out.at(-1);
    if (ult && ult.falante === f.falante && f.inicioSeg - ult.inicioSeg < 30) ult.texto += ' ' + f.texto;
    else out.push({ ...f });
  }
  return out;
}

/** Divide em blocos de até N falas com sobreposição, para caber no contexto do modelo. */
export function blocos(falas: Fala[], tamanho = 60, sobreposicao = 5) {
  const r: { de: number; ate: number }[] = [];
  for (let i = 0; i < falas.length; i += tamanho - sobreposicao) {
    r.push({ de: i, ate: Math.min(falas.length, i + tamanho) });
    if (i + tamanho >= falas.length) break;
  }
  return r;
}
