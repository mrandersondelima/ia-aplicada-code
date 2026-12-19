// src/reuniao/verificar.ts
import type { ExtracaoT } from './extracao.js';
import type { Reuniao } from './tipos.js';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/** Resolve prazos relativos comuns em português a partir da data da reunião (AAAA-MM-DD). Devolve null se não souber. */
export function resolverPrazo(texto: string | null, dataReuniao: string): string | null {
  if (!texto) return null;
  const t = norm(texto);
  const base = new Date(dataReuniao + 'T12:00:00Z');
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const somar = (n: number) => { const d = new Date(base); d.setUTCDate(d.getUTCDate() + n); return d; };
  if (/\bhoje\b/.test(t)) return iso(base);
  if (/\bamanha\b/.test(t)) return iso(somar(1));
  const dias: Record<string, number> = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
  for (const [nome, alvo] of Object.entries(dias)) {
    if (new RegExp(`\\b${nome}\\b`).test(t)) {
      let delta = (alvo - base.getUTCDay() + 7) % 7;
      if (delta === 0) delta = 7;                       // "até sexta" dito numa sexta = próxima sexta (convenção; confirme)
      if (/proxima semana|semana que vem/.test(t)) delta += delta <= 7 - base.getUTCDay() ? 0 : 0;
      return iso(somar(delta));
    }
  }
  const m = texto.match(/\b(\d{1,2})\/(\d{1,2})\b/) ?? t.match(/\b(?:dia )?(\d{1,2})\b/);   // dd/mm no texto original: norm() remove a barra
  if (m) {
    const dia = +m[1], mes = m[2] ? +m[2] : base.getUTCMonth() + 1; let ano = base.getUTCFullYear();
    let d = new Date(Date.UTC(ano, mes - 1, dia, 12));
    if (d.getUTCMonth() !== mes - 1) return null;       // data inválida (ex.: 31/02)
    if (d < base) {
      // só o dia ('dia 5') → mês seguinte; dia e mês explícitos ('5/3') → ano seguinte
      d = m[2] ? new Date(Date.UTC(ano + 1, mes - 1, dia, 12)) : new Date(Date.UTC(ano, mes, dia, 12));
      if (d.getUTCDate() !== dia) return null;           // o mês seguinte não tem esse dia
    }
    return iso(d);
  }
  return null;                                          // "em breve", "quando der": sem data
}

export interface Problema { tipo: string; item: string; detalhe: string }

export function verificarExtracao(e: ExtracaoT, r: Reuniao, de: number, ate: number) {
  const problemas: Problema[] = []; const nomes = new Set(r.participantes.map(norm));
  const checarFontes = (rot: string, f: number[]) => { for (const i of f) if (i < de || i >= ate) problemas.push({ tipo: 'fonte-invalida', item: rot, detalhe: `fala ${i} fora do bloco ${de}-${ate - 1}` }); };
  for (const d of e.decisoes) checarFontes(d.texto, d.fontes);
  for (const a of e.acoes) {
    checarFontes(a.descricao, a.fontes);
    if (a.responsavel && !nomes.has(norm(a.responsavel))) problemas.push({ tipo: 'responsavel-desconhecido', item: a.descricao, detalhe: a.responsavel });
    if (a.responsavel) {
      const ligado = a.fontes.some(i => r.falas[i] && (norm(r.falas[i].falante) === norm(a.responsavel!) || norm(r.falas[i].texto).includes(norm(a.responsavel!).split(' ')[0])));
      if (!ligado) problemas.push({ tipo: 'atribuicao-sem-suporte', item: a.descricao, detalhe: `nenhuma fonte liga ${a.responsavel} à ação` });
    }
  }
  for (const x of e.riscos) checarFontes(x.texto, x.fontes);
  for (const x of e.perguntas) checarFontes(x.texto, x.fontes);
  return problemas;
}

const tokens = (s: string) => new Set(norm(s).split(' ').filter(w => w.length > 3));
export const jaccard = (a: string, b: string) => { const A = tokens(a), B = tokens(b); const i = [...A].filter(x => B.has(x)).length; return i / (A.size + B.size - i || 1); };

/** Remove itens quase idênticos vindos de blocos sobrepostos. */
export function deduplicar<T extends { fontes: number[] }>(itens: T[], texto: (x: T) => string, limiar = 0.6): T[] {
  const out: T[] = [];
  for (const x of itens) {
    const dup = out.find(y => jaccard(texto(x), texto(y)) >= limiar || x.fontes.some(f => y.fontes.includes(f)) && jaccard(texto(x), texto(y)) >= 0.4);
    if (dup) dup.fontes = [...new Set([...dup.fontes, ...x.fontes])].sort((a, b) => a - b); else out.push({ ...x });
  }
  return out;
}
