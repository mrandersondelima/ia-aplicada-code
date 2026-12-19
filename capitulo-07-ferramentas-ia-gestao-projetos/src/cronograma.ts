// src/cronograma.ts
export interface Atividade { id: string; nome: string; duracao: number; depende: string[] }
export interface Calculada extends Atividade { es: number; ef: number; ls: number; lf: number; folga: number; critica: boolean }

export function ordemTopologica(ats: Atividade[]): Atividade[] {
  const porId = new Map(ats.map(a => [a.id, a])); const estado = new Map<string, 0 | 1 | 2>(); const out: Atividade[] = [];
  const visitar = (a: Atividade, trilha: string[]) => {
    const s = estado.get(a.id);
    if (s === 2) return;
    if (s === 1) throw new Error(`Dependência circular: ${[...trilha, a.id].join(' → ')}`);
    estado.set(a.id, 1);
    for (const d of a.depende) { const p = porId.get(d); if (!p) throw new Error(`${a.id} depende de ${d}, que não existe`); visitar(p, [...trilha, a.id]); }
    estado.set(a.id, 2); out.push(a);
  };
  for (const a of ats) visitar(a, []);
  return out;
}

export function caminhoCritico(ats: Atividade[]): { atividades: Calculada[]; duracaoTotal: number; caminho: string[] } {
  const ordem = ordemTopologica(ats); const c = new Map<string, Calculada>();
  for (const a of ordem) {                                                      // passada para a frente
    const es = a.depende.length ? Math.max(...a.depende.map(d => c.get(d)!.ef)) : 0;
    c.set(a.id, { ...a, es, ef: es + a.duracao, ls: 0, lf: 0, folga: 0, critica: false });
  }
  const total = Math.max(...[...c.values()].map(x => x.ef));
  const sucessoras = new Map<string, string[]>(); for (const a of ordem) for (const d of a.depende) sucessoras.set(d, [...(sucessoras.get(d) ?? []), a.id]);
  for (const a of [...ordem].reverse()) {                                       // passada para trás
    const x = c.get(a.id)!; const suc = sucessoras.get(a.id) ?? [];
    x.lf = suc.length ? Math.min(...suc.map(s => c.get(s)!.ls)) : total;
    x.ls = x.lf - x.duracao; x.folga = x.ls - x.es; x.critica = x.folga === 0;
  }
  const lista = ordem.map(a => c.get(a.id)!);
  // reconstrói um caminho crítico: parte de uma atividade crítica sem predecessora crítica e segue as sucessoras críticas
  const crit = lista.filter(x => x.critica);
  let atual = crit.find(x => !x.depende.some(d => c.get(d)!.critica)); const caminho: string[] = [];
  while (atual) { caminho.push(atual.id); atual = crit.find(x => x.depende.includes(atual!.id) && x.es === atual!.ef); }
  return { atividades: lista, duracaoTotal: total, caminho };
}
