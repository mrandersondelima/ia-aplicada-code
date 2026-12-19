// src/simulacao/simular.ts
import { NIVEIS, gerarCarga, mulberry32, type Cenario, type Nivel } from './modelo.js';
import type { Estrategia } from './estrategias.js';

export interface Resumo { nome: string; custoModeloUSD: number; bons: number; ruins: number; qualidade: number; latMediaMs: number; latP95Ms: number; chamadasPorNivel: Record<Nivel, number>; escalonadas: number }

/** Mesma semente = mesma carga, para qualquer estratégia (comparação pareada). O sorteio da estratégia usa um fluxo separado. */
export function simular(nome: string, estrategia: Estrategia, cenario: Cenario, semente: number, correlacao = 0): Resumo {
  const carga = gerarCarga(cenario, mulberry32(semente));
  const ctx = { rng: mulberry32(semente + 1), correlacao };
  let custo = 0, bons = 0, escalonadas = 0;
  const lat: number[] = [];
  const chamadas: Record<Nivel, number> = { pequeno: 0, medio: 0, grande: 0 };
  for (const r of carga) {
    const d = estrategia(r, ctx);
    custo += d.custoUSD; lat.push(d.latenciaMs); if (d.bom) bons++; if (d.niveis.length > 1) escalonadas++;
    for (const n of d.niveis) chamadas[n]++;
  }
  lat.sort((a, b) => a - b);
  const n = carga.length;
  return { nome, custoModeloUSD: custo, bons, ruins: n - bons, qualidade: bons / n, latMediaMs: lat.reduce((s, x) => s + x, 0) / n, latP95Ms: lat[Math.min(n - 1, Math.ceil(0.95 * n) - 1)], chamadasPorNivel: chamadas, escalonadas };
}

export const custoTotalUSD = (r: Resumo, custoErroUSD: number) => r.custoModeloUSD + r.ruins * custoErroUSD;
export const custoPorRespostaBoaUSD = (r: Resumo) => (r.bons === 0 ? Infinity : r.custoModeloUSD / r.bons);

/** Custo por erro em que as duas estratégias empatam. `barata` tem menos custo de modelo e mais respostas ruins que `cara`. */
export function equilibrio(barata: Resumo, cara: Resumo): number {
  const dRuins = barata.ruins - cara.ruins, dCusto = cara.custoModeloUSD - barata.custoModeloUSD;
  return dRuins <= 0 || dCusto <= 0 ? NaN : dCusto / dRuins;
}

/** Repete com várias sementes e devolve média e desvio-padrão do custo total, para ver o ruído da simulação. */
export function repetir(nome: string, estrategia: Estrategia, cenario: Cenario, sementes: number[], custoErroUSD: number, correlacao = 0) {
  const totais = sementes.map(s => custoTotalUSD(simular(nome, estrategia, cenario, s, correlacao), custoErroUSD));
  const media = totais.reduce((s, x) => s + x, 0) / totais.length;
  const desvio = Math.sqrt(totais.reduce((s, x) => s + (x - media) ** 2, 0) / Math.max(1, totais.length - 1));
  return { nome, media, desvio };
}

export function relatorio(rs: Resumo[], custoErroUSD: number): string {
  const f = (x: number, d = 2) => x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const linhas = rs.map(r => [r.nome, f(r.custoModeloUSD), f(r.qualidade * 100, 2) + '%', String(r.ruins), f(r.ruins * custoErroUSD), f(custoTotalUSD(r, custoErroUSD)), `${r.latMediaMs.toFixed(0)}/${r.latP95Ms}`]);
  return [['estratégia', 'custo modelo', 'qualidade', 'ruins', 'custo erros', 'total', 'lat média/p95 (ms)'], ...linhas].map(l => l.join(' | ')).join('\n');
}
