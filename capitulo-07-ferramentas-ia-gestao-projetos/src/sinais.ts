// src/sinais.ts
export interface Sinal { id: string; gravidade: 'info' | 'atencao' | 'alerta'; titulo: string; evidencia: Record<string, number | string>; riscoRelacionado?: string }

const mediana = (v: number[]) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Escore robusto (mediana e MAD): resistente a valores extremos. */
export function escoreRobusto(janela: number[], x: number) {
  const med = mediana(janela), mad = mediana(janela.map(v => Math.abs(v - med))) || 1e-9;
  return (x - med) / (1.4826 * mad);                           // negativo = abaixo do normal
}

export function sinalVelocidade(historico: number[], atual: number): Sinal | null {
  if (historico.length < 5) return null;                       // dados insuficientes: não decide
  const z = escoreRobusto(historico, atual);
  if (z <= -3) return { id: 'velocidade-queda', gravidade: 'alerta', titulo: 'Queda forte de velocidade', evidencia: { atual, medianaHistorica: mediana(historico), escoreRobusto: +z.toFixed(1) } };
  if (z <= -2) return { id: 'velocidade-queda', gravidade: 'atencao', titulo: 'Velocidade abaixo do normal', evidencia: { atual, medianaHistorica: mediana(historico), escoreRobusto: +z.toFixed(1) } };
  return null;
}

export function sinalEscopo(pontosBase: number, pontosAtuais: number): Sinal | null {
  if (pontosBase <= 0) return null;
  const crescimento = (pontosAtuais - pontosBase) / pontosBase;
  if (crescimento >= 0.2) return { id: 'escopo-cresce', gravidade: 'alerta', titulo: 'Escopo cresceu mais de 20%', evidencia: { pontosBase, pontosAtuais, crescimentoPct: +(100 * crescimento).toFixed(1) } };
  if (crescimento >= 0.1) return { id: 'escopo-cresce', gravidade: 'atencao', titulo: 'Escopo cresceu mais de 10%', evidencia: { pontosBase, pontosAtuais, crescimentoPct: +(100 * crescimento).toFixed(1) } };
  return null;
}

export interface ItemAndamento { id: string; titulo: string; diasEmAndamento: number; bloqueado: boolean }
export function sinalEnvelhecimento(itens: ItemAndamento[], p85CicloDias: number): Sinal[] {
  return itens.filter(i => i.diasEmAndamento > p85CicloDias).map(i => ({
    id: `envelhecendo-${i.id}`, gravidade: i.bloqueado || i.diasEmAndamento > 2 * p85CicloDias ? 'alerta' as const : 'atencao' as const,
    titulo: `${i.id} está há ${i.diasEmAndamento} dias em andamento`, evidencia: { diasEmAndamento: i.diasEmAndamento, p85Historico: p85CicloDias, bloqueado: i.bloqueado ? 'sim' : 'não' }
  }));
}
