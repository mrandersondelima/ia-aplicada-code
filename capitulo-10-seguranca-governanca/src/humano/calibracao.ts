// src/humano/calibracao.ts
export interface Previsao { confianca: number; acertou: boolean }

/** Erro de calibração esperado com `faixas` faixas de largura igual em [0, 1]. */
export function erroDeCalibracao(ps: Previsao[], faixas = 10): number {
  if (ps.length === 0) throw new Error('Sem previsões');
  const soma = new Array<number>(faixas).fill(0), acertos = new Array<number>(faixas).fill(0), contagem = new Array<number>(faixas).fill(0);
  for (const p of ps) {
    if (p.confianca < 0 || p.confianca > 1) throw new Error('Confiança deve estar entre 0 e 1');
    const f = Math.min(faixas - 1, Math.floor(p.confianca * faixas));
    soma[f] += p.confianca; acertos[f] += p.acertou ? 1 : 0; contagem[f]++;
  }
  let ece = 0;
  for (let f = 0; f < faixas; f++) if (contagem[f] > 0) ece += (contagem[f] / ps.length) * Math.abs(soma[f] / contagem[f] - acertos[f] / contagem[f]);
  return ece;
}
// erroDeCalibracao([{0.9,true},{0.9,true},{0.9,false},{0.6,true},{0.6,false}], 2) = 0.18
