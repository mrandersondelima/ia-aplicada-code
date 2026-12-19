// src/multi/barramento.ts (em memória, para estudo; em produção use Redis, RabbitMQ, SQS...)
import { EventEmitter } from 'node:events';
export interface Mensagem { id: string; de: string; para: string; tipo: 'tarefa' | 'resultado' | 'erro'; corpo: string; correlationId: string; }

export class Barramento {
  private ee = new EventEmitter();
  enviar(m: Mensagem) { queueMicrotask(() => this.ee.emit(m.para, m)); }
  ouvir(nome: string, tratador: (m: Mensagem) => Promise<void>) {
    this.ee.on(nome, m => { tratador(m).catch(e => this.enviar({ id: crypto.randomUUID(), de: nome, para: m.de, tipo: 'erro', corpo: String(e), correlationId: m.correlationId })); });
  }
}
