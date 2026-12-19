// src/ferramentas.ts
import * as z from 'zod/v4';
import type { ToolSpec, ToolCall } from './llm.js';

export interface Ferramenta<T extends z.ZodType = z.ZodType> {
  nome: string; descricao: string; args: T;
  executar: (a: z.infer<T>) => Promise<string>;
}

export class Toolbox {
  private mapa = new Map<string, Ferramenta<any>>();
  private brutas = new Map<string, { nome: string; descricao: string; schema: Record<string, unknown>; executar: (a: any) => Promise<string> }>();
  registrarBruto(f: { nome: string; descricao: string; schema: Record<string, unknown>; executar: (a: any) => Promise<string> }) { this.brutas.set(f.nome, f); return this; }
  registrar<T extends z.ZodType>(f: Ferramenta<T>) { this.mapa.set(f.nome, f); return this; }

  specs(): ToolSpec[] {
    return [
      ...[...this.mapa.values()].map(f => ({
        name: f.nome, description: f.descricao,
        schema: z.toJSONSchema(f.args) as Record<string, unknown>
      })),
      ...[...this.brutas.values()].map(f => ({ name: f.nome, description: f.descricao, schema: f.schema }))
    ];
  }

  async executar(c: ToolCall): Promise<{ texto: string; erro: boolean }> {
    const bruta = this.brutas.get(c.name);
    if (bruta) {
      try { return { texto: await bruta.executar(c.args), erro: false }; }
      catch (e) { return { texto: `Falha em ${c.name}: ${(e as Error).message}`, erro: true }; }
    }
    const f = this.mapa.get(c.name);
    if (!f) return { texto: `Ferramenta desconhecida: ${c.name}. Disponíveis: ${[...this.mapa.keys()].join(', ')}`, erro: true };
    const v = f.args.safeParse(c.args);
    if (!v.success) return { texto: `Argumentos inválidos para ${c.name}: ${v.error.message}`, erro: true };
    try { return { texto: await f.executar(v.data), erro: false }; }
    catch (e) { return { texto: `Falha em ${c.name}: ${(e as Error).message}`, erro: true }; }
  }
}
