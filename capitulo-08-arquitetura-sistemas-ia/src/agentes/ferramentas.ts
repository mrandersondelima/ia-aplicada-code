// src/agentes/ferramentas.ts
import * as z from 'zod/v4';

export interface Ferramenta<A = unknown, R = unknown> {
  nome: string; descricao: string; esquema: z.ZodType<A>;
  efeito: 'leitura' | 'escrita';                         // classificação de risco
  executar: (args: A, ctx: ContextoFerramenta) => Promise<R>;
}
export interface ContextoFerramenta { usuario: string; permissoes: Set<string> }

export class Caixa {
  private m = new Map<string, Ferramenta<any, any>>();
  registrar<A, R>(f: Ferramenta<A, R>) { if (this.m.has(f.nome)) throw new Error(`Duplicada: ${f.nome}`); this.m.set(f.nome, f); return this; }
  descrever() { return [...this.m.values()].map(f => `- ${f.nome}(${JSON.stringify(z.toJSONSchema(f.esquema).properties ?? {})}): ${f.descricao} [${f.efeito}]`).join('\n'); }
  async chamar(nome: string, argsBrutos: unknown, ctx: ContextoFerramenta): Promise<{ ok: boolean; resultado?: unknown; erro?: string }> {
    const f = this.m.get(nome); if (!f) return { ok: false, erro: `Ferramenta inexistente: ${nome}` };
    const p = f.esquema.safeParse(argsBrutos); if (!p.success) return { ok: false, erro: `Argumentos inválidos: ${p.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')}` };
    if (f.efeito === 'escrita' && !ctx.permissoes.has(`escrever:${f.nome}`)) return { ok: false, erro: `Sem permissão para ${f.nome}` };   // autorização no código, não no prompt
    try { return { ok: true, resultado: await f.executar(p.data, ctx) }; } catch (e) { return { ok: false, erro: (e as Error).message.slice(0, 300) }; }
  }
}
