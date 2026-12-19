// src/operacao/fim-de-vida.ts
export const diasAteFimDeVida = (fimISO: string, hoje: Date = new Date()): number => Math.ceil((Date.parse(fimISO) - hoje.getTime()) / 86_400_000);

export type SituacaoMigracao = 'ok' | 'planejar' | 'migrar_agora' | 'vencido';
/** `prazoMigracaoDias`: quanto tempo a migração costuma levar (com folga). */
export function situacaoMigracao(diasRestantes: number, prazoMigracaoDias: number): SituacaoMigracao {
  if (diasRestantes <= 0) return 'vencido';
  if (diasRestantes <= prazoMigracaoDias) return 'migrar_agora';
  if (diasRestantes <= prazoMigracaoDias * 2) return 'planejar';
  return 'ok';
}
// situacaoMigracao(100, 60) = 'planejar'; situacaoMigracao(50, 60) = 'migrar_agora'; situacaoMigracao(200, 60) = 'ok'
