// src/hitl/fila-revisao.ts
import type { Proposta } from './aprovacao.js';

const PESO: Record<number, number> = { 1: 10, 2: 30 };                                // aprovação dupla pesa mais
export function prioridade(p: Proposta, agora: number, slaMs = 4 * 3_600_000): number {
  return (PESO[p.exigidas] ?? 10) + ((agora - p.criadaEm) / slaMs) * 20;               // envelhecimento: após um SLA inteiro, soma 20 pontos
}
export const ordenarFila = (ps: Proposta[], agora: number) => [...ps].sort((a, b) => prioridade(b, agora) - prioridade(a, agora));
