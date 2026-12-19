// src/integracoes/idempotencia.ts
export interface Registro { get(chave: string): Promise<{ id: string; url: string } | undefined>; set(chave: string, v: { id: string; url: string }): Promise<void> }
export class RegistroEmMemoria implements Registro {
  private m = new Map<string, { id: string; url: string }>();
  async get(c: string) { return this.m.get(c); } async set(c: string, v: { id: string; url: string }) { this.m.set(c, v); }
}

/** Envolve um adaptador para que a mesma chave nunca crie duas tarefas. */
import type { Quadro, NovaTarefa } from './contrato.js';
export function idempotente(q: Quadro, reg: Registro): Quadro {
  return {
    ...q, nome: q.nome,
    async criarTarefa(t: NovaTarefa) {
      const ja = await reg.get(t.chaveIdempotencia); if (ja) return { ...ja, jaExistia: true };
      const r = await q.criarTarefa(t); await reg.set(t.chaveIdempotencia, { id: r.id, url: r.url }); return { ...r, jaExistia: false };
    },
    comentar: (id, texto) => q.comentar(id, texto), mudarStatus: (id, s) => q.mudarStatus(id, s)
  };
}
