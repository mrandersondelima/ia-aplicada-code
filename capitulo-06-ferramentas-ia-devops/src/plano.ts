// src/plano.ts
import type { ComandoT } from './comandos.js';

export interface PlanoMudanca {
  id: string; comando: ComandoT; solicitante: string; criadoEm: number; hash: string;
  atual: Record<string, unknown>; proposto: Record<string, unknown>; impacto: string[]; reversao: string;
}

export async function planejar(c: ComandoT, solicitante: string, cluster: { estado(app: string, amb: string): Promise<{ replicas: number; versao: string; hpa?: { min: number; max: number } }> }): Promise<PlanoMudanca> {
  const e = await cluster.estado(c.app, c.ambiente);
  const impacto: string[] = []; let proposto: any = {}; let reversao = '';
  if (c.acao === 'scale') {
    proposto = { replicas: c.replicas }; reversao = `/ops scale ${c.app} ${e.replicas} ${c.ambiente}`;
    if (c.replicas < e.replicas) impacto.push(`Reduz capacidade em ${Math.round(100 * (1 - c.replicas / Math.max(1, e.replicas)))}%`);
    if (e.hpa) { impacto.push(`HPA ativo (${e.hpa.min}-${e.hpa.max}): o HPA pode desfazer o ajuste manual`); if (c.replicas < e.hpa.min || c.replicas > e.hpa.max) impacto.push('Valor fora dos limites do HPA'); }
  } else if (c.acao === 'deploy') {
    proposto = { versao: c.versao }; reversao = `/ops rollback ${c.app} ${c.ambiente}`;
    impacto.push(`Troca ${e.versao} → ${c.versao} com rolling update`);
  } else if (c.acao === 'rollback') { proposto = { versao: 'revisão anterior' }; reversao = 'novo deploy da versão atual'; impacto.push(`Volta de ${e.versao} para a revisão anterior`); }
  const corpo = JSON.stringify({ c, e, proposto });
  const hash = createHash('sha256').update(corpo).digest('hex').slice(0, 16);
  return { id: randomUUID(), comando: c, solicitante, criadoEm: Date.now(), hash, atual: e, proposto, impacto, reversao };
}
import { createHash, randomUUID } from 'node:crypto';
