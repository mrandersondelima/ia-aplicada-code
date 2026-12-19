// src/linha-do-tempo.ts
export interface Evento { quando: string; fonte: 'alerta' | 'chat' | 'deploy' | 'acao' | 'metrica'; texto: string }

export function montarLinhaDoTempo(...fontes: Evento[][]): Evento[] {
  return fontes.flat().sort((a, b) => Date.parse(a.quando) - Date.parse(b.quando));
}

export function metricasDoIncidente(ev: Evento[], inicioImpacto: string, deteccao: string, mitigacao: string, resolucao: string) {
  const min = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 60000);
  return { tempoAteDetectar: min(inicioImpacto, deteccao), tempoAteMitigar: min(deteccao, mitigacao), duracaoTotal: min(inicioImpacto, resolucao) };   // MTTD, tempo de mitigação e duração
}
