// src/simulacao/estrategias.ts
import { CATALOGO, NIVEIS, custoChamada, type Complexidade, type Nivel, type Requisicao } from './modelo.js';

export interface Contexto { rng: () => number; correlacao: number }
export interface Desfecho { niveis: Nivel[]; custoUSD: number; latenciaMs: number; bom: boolean }
export type Estrategia = (r: Requisicao, c: Contexto) => Desfecho;

/** Uma chamada a um nível: custo, latência e se a resposta é aceitável. A correlação decide se reutiliza a dificuldade latente. */
function chamar(n: Nivel, r: Requisicao, c: Contexto) {
  const p = CATALOGO[n].pSucesso[r.complexidade];
  const u = c.rng() < c.correlacao ? r.u : c.rng();
  return { ok: u < p, custoUSD: custoChamada(n, r.tokensEntrada, r.tokensSaida), latenciaMs: CATALOGO[n].latenciaMs };
}

export const unico = (n: Nivel): Estrategia => (r, c) => {
  const k = chamar(n, r, c);
  return { niveis: [n], custoUSD: k.custoUSD, latenciaMs: k.latenciaMs, bom: k.ok };
};

const IDEAL: Record<Complexidade, number> = { simples: 0, media: 1, dificil: 2 };

/** Roteador com erro de classificação: `subestima` manda ao nível abaixo do ideal; `superestima`, ao de cima. */
export const roteador = (o: { subestima: number; superestima: number }): Estrategia => (r, c) => {
  let i = IDEAL[r.complexidade];
  const x = c.rng();
  if (x < o.subestima) i = Math.max(0, i - 1);
  else if (x < o.subestima + o.superestima) i = Math.min(NIVEIS.length - 1, i + 1);
  return unico(NIVEIS[i])(r, c);
};

export interface Verificador { aceitaBoa: number; aceitaRuim: number }     // P(aceitar | resposta boa) e P(aceitar | resposta ruim)
export const VERIFICADOR_PERFEITO: Verificador = { aceitaBoa: 1, aceitaRuim: 0 };

/** Cascata: tenta o nível mais barato e escala quando o verificador rejeita. O último nível é aceito sem verificação. */
export const cascata = (o: { verificador: Verificador; niveis?: Nivel[] }): Estrategia => (r, c) => {
  const niveis = o.niveis ?? NIVEIS;
  const usados: Nivel[] = []; let custoUSD = 0, latenciaMs = 0, bom = false;
  for (let i = 0; i < niveis.length; i++) {
    const k = chamar(niveis[i], r, c);
    usados.push(niveis[i]); custoUSD += k.custoUSD; latenciaMs += k.latenciaMs; bom = k.ok;
    if (i === niveis.length - 1) break;
    const aceita = c.rng() < (k.ok ? o.verificador.aceitaBoa : o.verificador.aceitaRuim);
    if (aceita) break;
  }
  return { niveis: usados, custoUSD, latenciaMs, bom };
};
