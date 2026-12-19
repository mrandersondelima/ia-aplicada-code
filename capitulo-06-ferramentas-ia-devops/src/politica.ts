// src/politica.ts
import type { ComandoT } from './comandos.js';
export type Papel = 'viewer' | 'dev' | 'sre';

const PERMISSOES: Record<Papel, Record<string, ComandoT['acao'][]>> = {
  viewer: { dev: ['investigar'], staging: ['investigar'], prod: ['investigar'] },
  dev:    { dev: ['deploy', 'scale', 'rollback', 'investigar'], staging: ['deploy', 'scale', 'rollback', 'investigar'], prod: ['investigar'] },
  sre:    { dev: ['deploy', 'scale', 'rollback', 'investigar'], staging: ['deploy', 'scale', 'rollback', 'investigar'], prod: ['deploy', 'scale', 'rollback', 'investigar'] }
};

export type Decisao =
  | { tipo: 'negado'; motivo: string }
  | { tipo: 'direto' }                                            // somente leitura: executa sem aprovação
  | { tipo: 'aprovacao'; aprovadores: Papel[]; expiraEmMin: number };

export function decidir(papel: Papel, c: ComandoT, agora = new Date()): Decisao {
  if (!PERMISSOES[papel]?.[c.ambiente]?.includes(c.acao)) return { tipo: 'negado', motivo: `Papel ${papel} não pode ${c.acao} em ${c.ambiente}` };
  if (c.acao === 'investigar') return { tipo: 'direto' };
  if (c.ambiente === 'prod') {
    const h = agora.getUTCHours();                                // exemplo: congelamento fora do horário comercial
    if (h < 11 || h >= 21) return { tipo: 'negado', motivo: 'Janela de mudança de produção fechada (fora do horário comercial)' };
    if (c.acao === 'scale' && c.replicas === 0) return { tipo: 'negado', motivo: 'Zerar réplicas em produção exige procedimento de manutenção' };
    return { tipo: 'aprovacao', aprovadores: ['sre'], expiraEmMin: 15 };
  }
  return c.ambiente === 'staging' ? { tipo: 'aprovacao', aprovadores: ['dev', 'sre'], expiraEmMin: 30 } : { tipo: 'direto' };
}
