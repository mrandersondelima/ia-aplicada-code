// src/ajuste/registro-modelos.ts
export type EstadoModelo = 'candidato' | 'canary' | 'producao' | 'aposentado';
export interface RegistroModelo {
  id: string; provedor: string; modeloBase: string; modeloAjustado: string; versaoDados: string;
  hiperparametros: Record<string, unknown>; metricas?: Record<string, number>;
  estado: EstadoModelo; criadoEm: string; substitui?: string;
}

export class RegistroDeModelos {
  private itens = new Map<string, RegistroModelo>();
  constructor(private agora: () => string = () => new Date().toISOString()) {}

  registrar(r: Omit<RegistroModelo, 'estado' | 'criadoEm'>): RegistroModelo {
    if (this.itens.has(r.id)) throw new Error(`Já existe um modelo com id ${r.id}`);
    const novo: RegistroModelo = { ...r, estado: 'candidato', criadoEm: this.agora() };
    this.itens.set(r.id, novo); return novo;
  }
  obter(id: string): RegistroModelo { const m = this.itens.get(id); if (!m) throw new Error(`Modelo inexistente: ${id}`); return m; }
  emProducao(): RegistroModelo | undefined { return [...this.itens.values()].find(m => m.estado === 'producao'); }

  atualizarMetricas(id: string, metricas: Record<string, number>) { this.obter(id).metricas = { ...this.obter(id).metricas, ...metricas }; }
  iniciarCanary(id: string) { const m = this.obter(id); if (m.estado !== 'candidato') throw new Error('Só candidatos entram em canary'); m.estado = 'canary'; }

  /** Promove ao estado de produção se passar no gate (que recebe as métricas). O atual vai a 'aposentado' e fica guardado como 'substitui'. */
  promover(id: string, gate: (metricas: Record<string, number>) => boolean) {
    const m = this.obter(id);
    if (!m.metricas) throw new Error('Sem métricas de avaliação: não pode ser promovido');
    if (!gate(m.metricas)) throw new Error('As métricas não passam no gate de promoção');
    const atual = this.emProducao();
    if (atual && atual.id !== id) { atual.estado = 'aposentado'; m.substitui = atual.id; }
    m.estado = 'producao';
  }

  /** Reverte: o modelo atual vira 'aposentado' e o que ele substituiu volta a 'producao'. */
  reverter(): RegistroModelo {
    const atual = this.emProducao();
    if (!atual?.substitui) throw new Error('Não há versão anterior para a qual voltar');
    const anterior = this.obter(atual.substitui);
    atual.estado = 'aposentado'; anterior.estado = 'producao';
    return anterior;
  }
  listar(): RegistroModelo[] { return [...this.itens.values()]; }
}
