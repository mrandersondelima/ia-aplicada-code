interface Mudanca { address: string; type: string; change: { actions: string[]; after?: any } }
export function resumirPlano(plano: { resource_changes?: Mudanca[] }) {
  const rc = plano.resource_changes ?? [];
  const cont = { criar: 0, atualizar: 0, destruir: 0, substituir: 0 };
  const alertas: string[] = [];
  for (const r of rc) {
    const a = r.change.actions;
    if (a.includes('delete') && a.includes('create')) { cont.substituir++; alertas.push(`SUBSTITUIÇÃO (destrói e recria): ${r.address}`); }
    else if (a.includes('delete')) { cont.destruir++; alertas.push(`DESTRUIÇÃO: ${r.address}`); }
    else if (a.includes('create')) cont.criar++;
    else if (a.includes('update')) cont.atualizar++;
  }
  return { total: rc.length, ...cont, alertas };
}
