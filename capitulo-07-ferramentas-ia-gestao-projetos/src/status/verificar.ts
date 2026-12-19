// src/status/verificar.ts
import type { PacoteFatos } from './fatos.js';

const nums = (t: string) => [...t.matchAll(/\d+(?:[.,]\d+)?/g)].map(m => m[0].replace(',', '.'));

export function numerosPermitidos(p: PacoteFatos): Set<string> {
  const s = new Set<string>(); const add = (v: unknown) => { for (const n of nums(String(v))) s.add(String(+n)); };
  JSON.stringify(p).replace(/\d+(?:\.\d+)?/g, m => { add(m); return m; });
  s.add(String(Math.round(p.indicadores.probPrazo * 100))); s.add(String(Math.round(p.indicadores.crescimentoEscopo * 100))); s.add(String(Math.round(p.indicadores.gastoSobrePlano * 100))); s.add(String(Math.round(p.indicadores.alocacaoMaxima * 100)));
  s.add(String(p.entregues.reduce((a, i) => a + i.pontos, 0))); s.add(String(p.entregues.length));
  return s;
}

export function checarNarrativa(texto: string, p: PacoteFatos) {
  const falhas: string[] = []; const ok = numerosPermitidos(p);
  for (const n of nums(texto)) if (!ok.has(String(+n))) falhas.push(`Número ausente no pacote: ${n}`);
  const mencionado = (needle: string) => texto.toLowerCase().includes(needle.toLowerCase());
  for (const d of p.decisoesPedidas) if (!mencionado(d.id) && !mencionado(d.pergunta.slice(0, 25))) falhas.push(`Pedido de decisão ${d.id} não aparece`);
  for (const r of p.riscosTop.filter(r => r.nivel === 'critico')) if (!mencionado(r.id) && !mencionado(r.descricao.slice(0, 25))) falhas.push(`Risco crítico ${r.id} não aparece`);
  for (const m of p.marcos.filter(m => m.status === 'atrasado' || m.status === 'em-risco')) if (!mencionado(m.nome)) falhas.push(`Marco ${m.nome} (${m.status}) não aparece`);
  return falhas;
}
