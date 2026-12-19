// src/multi/fila.ts
export interface Mensagem<T = unknown> { id: string; tarefaId: string; tipo: string; corpo: T; tentativas: number; ultimaFalha?: string }

export class Fila<T = unknown> {
  private pendentes: Mensagem<T>[] = []; private emProcessamento = new Map<string, Mensagem<T>>(); readonly mortas: Mensagem<T>[] = []; private vistos = new Set<string>();
  constructor(private maxTentativas = 3) {}
  publicar(m: Omit<Mensagem<T>, 'tentativas'>) { if (this.vistos.has(m.id)) return false; this.vistos.add(m.id); this.pendentes.push({ ...m, tentativas: 0 }); return true; }       // deduplica por id
  retirar(): Mensagem<T> | undefined { const m = this.pendentes.shift(); if (m) this.emProcessamento.set(m.id, m); return m; }
  confirmar(id: string) { this.emProcessamento.delete(id); }                                                  // ack
  falhar(id: string, erro: string) {                                                                           // nack: devolve ou envia para as mortas
    const m = this.emProcessamento.get(id); if (!m) return; this.emProcessamento.delete(id); m.tentativas++; m.ultimaFalha = erro;
    if (m.tentativas >= this.maxTentativas) this.mortas.push(m); else this.pendentes.push(m);
  }
  get tamanho() { return this.pendentes.length; }
}

/** Um worker que consome a fila com concorrência limitada, até esvaziar. */
export async function consumir<T>(fila: Fila<T>, tratar: (m: Mensagem<T>) => Promise<void>, concorrencia = 3) {
  const worker = async () => { for (let m = fila.retirar(); m; m = fila.retirar()) { try { await tratar(m); fila.confirmar(m.id); } catch (e) { fila.falhar(m.id, (e as Error).message); } } };
  await Promise.all(Array.from({ length: concorrencia }, worker));
}
