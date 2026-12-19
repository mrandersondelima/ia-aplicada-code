// src/ajuste/falso.ts
import type { ConfigAjuste, EstadoJob, ProvedorDeAjuste, StatusJob } from './provedor.js';

export class AjusteFalso implements ProvedorDeAjuste {
  readonly nome = 'falso';
  enviados: string[] = []; cancelados: string[] = []; private consultas = 0;
  /** `roteiro`: sequência de estados devolvidos a cada consulta; o último se repete. */
  constructor(private roteiro: EstadoJob[] = ['na_fila', 'executando', 'concluido'], private erro?: string) {}
  async enviarDados(caminho: string) { this.enviados.push(caminho); return `id-${this.enviados.length}`; }
  async criarJob(_c: ConfigAjuste, _t: string, _v?: string) { return 'job-1'; }
  async status(id: string): Promise<StatusJob> {
    const estado = this.roteiro[Math.min(this.consultas++, this.roteiro.length - 1)];
    return { id, estado, modeloAjustado: estado === 'concluido' ? 'ft:falso:loja-mais:1' : undefined, erro: estado === 'falhou' ? this.erro : undefined };
  }
  async cancelar(id: string) { this.cancelados.push(id); }
}
