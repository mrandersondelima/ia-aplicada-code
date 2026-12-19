// src/rightsizing.ts
export interface UsoContainer { nome: string; cpuRequest: number; memRequestMi: number; cpuP95: number; memP99Mi: number }

export function recomendar(u: UsoContainer, folga = 0.2) {
  const arred = (v: number, passo: number) => Math.max(passo, Math.ceil(v / passo) * passo);
  const cpu = +arred(u.cpuP95 * (1 + folga), 0.05).toFixed(2);               // cores (passos de 50m)
  const mem = arred(u.memP99Mi * (1 + folga), 16);                           // MiB (passos de 16)
  const economiaCpuPct = u.cpuRequest > 0 ? Math.round(100 * (1 - cpu / u.cpuRequest)) : 0;
  const economiaMemPct = u.memRequestMi > 0 ? Math.round(100 * (1 - mem / u.memRequestMi)) : 0;
  const risco = (cpu < u.cpuRequest * 0.3 || mem < u.memRequestMi * 0.3) ? 'médio: redução acima de 70%, validar com carga' : 'baixo';
  return { container: u.nome, requests: { cpu, memoriaMi: mem }, economiaCpuPct, economiaMemPct, risco };
}
