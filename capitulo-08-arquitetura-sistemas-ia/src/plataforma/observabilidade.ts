// src/plataforma/observabilidade.ts
import { randomUUID } from 'node:crypto';

export type Rotulos = Record<string, string>;
const chave = (nome: string, r: Rotulos) => `${nome}{${Object.keys(r).sort().map(k => `${k}="${r[k]}"`).join(',')}}`;

export class Metricas {
  private contadores = new Map<string, number>();
  private amostras = new Map<string, number[]>();
  contar(nome: string, r: Rotulos = {}, n = 1) { const k = chave(nome, r); this.contadores.set(k, (this.contadores.get(k) ?? 0) + n); }
  observar(nome: string, valor: number, r: Rotulos = {}) { const k = chave(nome, r); const a = this.amostras.get(k) ?? []; a.push(valor); this.amostras.set(k, a); }
  valor(nome: string, r: Rotulos = {}) { return this.contadores.get(chave(nome, r)) ?? 0; }
  /** Percentil por posto mais próximo (suficiente para explicar o conceito; em produção use histogramas com baldes). */
  percentil(nome: string, p: number, r: Rotulos = {}): number {
    const a = [...(this.amostras.get(chave(nome, r)) ?? [])].sort((x, y) => x - y);
    if (!a.length) return NaN;
    return a[Math.min(a.length - 1, Math.max(0, Math.ceil((p / 100) * a.length) - 1))];
  }
  somaDe(nome: string, r: Rotulos = {}) { return (this.amostras.get(chave(nome, r)) ?? []).reduce((s, x) => s + x, 0); }
}

export interface Span { id: string; paiId?: string; traceId: string; nome: string; inicioMs: number; fimMs?: number; atributos: Record<string, string | number | boolean>; erro?: string }

export class Rastreador {
  readonly spans: Span[] = [];
  constructor(private agora: () => number = Date.now) {}
  /** Executa `fn` dentro de um span. O trace e o pai vêm do contexto passado explicitamente (simples e testável). */
  async span<T>(nome: string, ctx: { traceId: string; paiId?: string }, fn: (s: Span) => Promise<T>, atributos: Span['atributos'] = {}): Promise<T> {
    const s: Span = { id: randomUUID().slice(0, 8), paiId: ctx.paiId, traceId: ctx.traceId, nome, inicioMs: this.agora(), atributos: { ...atributos } };
    this.spans.push(s);
    try { return await fn(s); }
    catch (e) { s.erro = e instanceof Error ? e.message : String(e); throw e; }
    finally { s.fimMs = this.agora(); }
  }
  doTrace(traceId: string) { return this.spans.filter(s => s.traceId === traceId); }
  /** Imprime a árvore de um trace, com a duração de cada trecho (útil em depuração). */
  arvore(traceId: string): string {
    const todos = this.doTrace(traceId); const linhas: string[] = [];
    const rec = (paiId: string | undefined, nivel: number) => {
      for (const s of todos.filter(x => x.paiId === paiId)) {
        linhas.push(`${'  '.repeat(nivel)}${s.nome} ${((s.fimMs ?? s.inicioMs) - s.inicioMs)}ms${s.erro ? ' ERRO: ' + s.erro : ''}`);
        rec(s.id, nivel + 1);
      }
    };
    rec(undefined, 0); return linhas.join('\n');
  }
}

/** Log estruturado (JSON, uma linha por evento). Mascara campos sensíveis ANTES de gravar. */
export type NivelLog = 'debug' | 'info' | 'warn' | 'error';
export function criarLogger(saida: (linha: string) => void, mascarar: (s: string) => string, base: Record<string, unknown> = {}) {
  const log = (nivel: NivelLog, msg: string, campos: Record<string, unknown> = {}) => {
    const limpo = Object.fromEntries(Object.entries({ ...base, ...campos }).map(([k, v]) => [k, typeof v === 'string' ? mascarar(v) : v]));
    saida(JSON.stringify({ ts: new Date().toISOString(), nivel, msg: mascarar(msg), ...limpo }));
  };
  return { debug: (m: string, c?: Record<string, unknown>) => log('debug', m, c), info: (m: string, c?: Record<string, unknown>) => log('info', m, c), warn: (m: string, c?: Record<string, unknown>) => log('warn', m, c), error: (m: string, c?: Record<string, unknown>) => log('error', m, c) };
}
