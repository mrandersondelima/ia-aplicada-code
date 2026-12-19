// src/plataforma/orcamento.ts
import type { LLM, Msg } from '../kit/llm.js';
import type { Nivel } from '../simulacao/modelo.js';
import { ErroOrcamento } from './gateway-llm.js';

export type EstadoOrcamento = 'normal' | 'alerta' | 'degradado' | 'bloqueado';
const ORDEM: Nivel[] = ['pequeno', 'medio', 'grande'];

export class ControleDeOrcamento {
  private gasto = new Map<string, number>();
  constructor(private limiteUSD: Record<string, number>, private faixas = { alerta: 0.8, degradado: 0.9 }) {}
  registrar(equipe: string, custoUSD: number) { this.gasto.set(equipe, (this.gasto.get(equipe) ?? 0) + custoUSD); }
  consumo(equipe: string): number {
    const l = this.limiteUSD[equipe];
    if (l === undefined || l <= 0) throw new Error(`Equipe sem orçamento definido: ${equipe}`);
    return (this.gasto.get(equipe) ?? 0) / l;
  }
  estado(equipe: string): EstadoOrcamento {
    const c = this.consumo(equipe);
    return c >= 1 ? 'bloqueado' : c >= this.faixas.degradado ? 'degradado' : c >= this.faixas.alerta ? 'alerta' : 'normal';
  }
  /** Nível mais caro permitido agora. `null` = bloqueado (o produto deve ter um comportamento definido para isso). */
  nivelMaximo(equipe: string): Nivel | null {
    switch (this.estado(equipe)) { case 'bloqueado': return null; case 'degradado': return 'pequeno'; default: return 'grande'; }
  }
  novoPeriodo() { this.gasto.clear(); }
}

/** Escolhe o nível pedido, mas nunca acima do permitido pelo orçamento; registra o custo real. */
export function comOrcamento(niveis: Record<Nivel, LLM>, ctrl: ControleDeOrcamento, equipe: string, escolher: (msgs: Msg[]) => Nivel): LLM {
  return { nome: `orcado(${equipe})`, async chat(msgs, op) {
    const max = ctrl.nivelMaximo(equipe);
    if (max === null) throw new ErroOrcamento(equipe);
    const pedido = escolher(msgs);
    const nivel = ORDEM.indexOf(pedido) > ORDEM.indexOf(max) ? max : pedido;
    const r = await niveis[nivel].chat(msgs, op);
    ctrl.registrar(equipe, r.custoUSD);
    return r;
  } };
}

export class ErroTetoDeTarefa extends Error {
  constructor(readonly motivo: 'custo' | 'chamadas', readonly gastoUSD: number, readonly chamadas: number) { super(`Teto de tarefa atingido (${motivo})`); this.name = 'ErroTetoDeTarefa'; }
}

/** Crie UM por tarefa. Conta a chamada ANTES de executá-la; o gasto pode passar do teto em no máximo uma chamada. */
export function comTetoDeTarefa(llm: LLM, o: { tetoUSD: number; maxChamadas: number }): LLM & { gastoUSD(): number; chamadas(): number } {
  let gasto = 0, n = 0;
  return { nome: `teto(${llm.nome})`, gastoUSD: () => gasto, chamadas: () => n,
    async chat(msgs, op) {
      if (n >= o.maxChamadas) throw new ErroTetoDeTarefa('chamadas', gasto, n);
      if (gasto >= o.tetoUSD) throw new ErroTetoDeTarefa('custo', gasto, n);
      n++;
      const r = await llm.chat(msgs, op); gasto += r.custoUSD; return r;
    } };
}

/** Projeção linear do gasto do mês. Com sazonalidade (picos no fim do mês), use uma projeção por dia da semana ou por histórico. */
export function projetarMes(gastoAteAgoraUSD: number, diaAtual: number, diasNoMes: number): number {
  if (diaAtual < 1 || diaAtual > diasNoMes) throw new Error('Dia inválido');
  return (gastoAteAgoraUSD / diaAtual) * diasNoMes;
}

const mediana = (v: number[]) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** Escore z robusto (mediana e MAD): resistente a valores atípicos no próprio histórico. Em módulo, acima de cerca de 3,5 costuma indicar anomalia. */
export function escoreRobusto(historico: number[], atual: number): number {
  if (historico.length < 5) throw new Error('Histórico insuficiente (mínimo 5 pontos)');
  const med = mediana(historico), mad = mediana(historico.map(x => Math.abs(x - med)));
  if (mad === 0) return atual === med ? 0 : atual > med ? Infinity : -Infinity;
  return (0.6745 * (atual - med)) / mad;
}
