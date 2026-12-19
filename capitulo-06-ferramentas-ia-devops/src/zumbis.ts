// src/zumbis.ts
export interface RecursoNuvem { id: string; tipo: 'volume' | 'snapshot' | 'ip' | 'lb' | 'vm'; anexado?: boolean; criadoEm: string; ultimoUso?: string; cpuMediaPct?: number; alvos?: number; tags: Record<string, string>; custoMensal: number }

export function suspeitosDeZumbi(rs: RecursoNuvem[], hoje = new Date()) {
  const dias = (iso?: string) => iso ? (hoje.getTime() - new Date(iso).getTime()) / 864e5 : Infinity;
  const out: { id: string; motivo: string; custoMensal: number; dono?: string; confianca: 'alta' | 'media' }[] = [];
  for (const r of rs) {
    if (r.tags['manter'] === 'true') continue;                                   // marcador explícito de exceção
    const dono = r.tags['time'];
    if (r.tipo === 'volume' && r.anexado === false && dias(r.criadoEm) > 14) out.push({ id: r.id, motivo: 'Volume desanexado há mais de 14 dias', custoMensal: r.custoMensal, dono, confianca: 'alta' });
    if (r.tipo === 'snapshot' && dias(r.criadoEm) > 90) out.push({ id: r.id, motivo: 'Snapshot com mais de 90 dias', custoMensal: r.custoMensal, dono, confianca: 'media' });
    if (r.tipo === 'ip' && r.anexado === false) out.push({ id: r.id, motivo: 'IP elástico sem associação', custoMensal: r.custoMensal, dono, confianca: 'alta' });
    if (r.tipo === 'lb' && (r.alvos ?? 0) === 0) out.push({ id: r.id, motivo: 'Balanceador sem alvos', custoMensal: r.custoMensal, dono, confianca: 'alta' });
    if (r.tipo === 'vm' && (r.cpuMediaPct ?? 100) < 3 && dias(r.ultimoUso) > 14) out.push({ id: r.id, motivo: 'VM com CPU média < 3% e sem uso há 14 dias', custoMensal: r.custoMensal, dono, confianca: 'media' });
  }
  return out.sort((a, b) => b.custoMensal - a.custoMensal);
}
