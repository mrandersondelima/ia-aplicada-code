// src/status/fatos.ts
import type { Indicadores } from './saude.js';

export interface ItemEntregue { id: string; titulo: string; pontos: number; concluidoEm: string }
export interface Marco { nome: string; dataPlanejada: string; dataPrevista: string; status: 'concluido' | 'no-prazo' | 'em-risco' | 'atrasado' }
export interface PedidoDecisao { id: string; pergunta: string; opcoes: string[]; prazoDecisao: string; impactoSeAtrasar: string; quem: string }

export interface PacoteFatos {
  projeto: string; periodo: { de: string; ate: string }; indicadores: Indicadores;
  entregues: ItemEntregue[]; velocidade: { atual: number; medianaHistorica: number };
  marcos: Marco[]; proximos: { id: string; titulo: string; responsavel?: string }[];
  riscosTop: { id: string; descricao: string; nivel: string; dono: string; mitigacao: string }[];
  problemas: { descricao: string; dono: string }[];
  decisoesPedidas: PedidoDecisao[];
  mudancasDesdeOUltimo: string[];
  premissasPrevisao: string;     // ex.: "baseada em 6 sprints; escopo +15%"
}

export function validarPacote(p: PacoteFatos): string[] {
  const erros: string[] = [];
  if (p.periodo.de > p.periodo.ate) erros.push('Período invertido');
  for (const m of p.marcos) if (m.status === 'no-prazo' && m.dataPrevista > m.dataPlanejada) erros.push(`Marco "${m.nome}" está "no prazo" mas a previsão passa da data planejada`);
  for (const e of p.entregues) if (e.concluidoEm < p.periodo.de || e.concluidoEm > p.periodo.ate) erros.push(`Item ${e.id} fora do período`);
  for (const d of p.decisoesPedidas) if (!d.quem || !d.prazoDecisao) erros.push(`Pedido ${d.id} sem destinatário ou prazo`);
  if (p.riscosTop.some(r => !r.dono)) erros.push('Há risco sem dono');
  return erros;
}

export const totalEntregue = (p: PacoteFatos) => p.entregues.reduce((s, i) => s + i.pontos, 0);
