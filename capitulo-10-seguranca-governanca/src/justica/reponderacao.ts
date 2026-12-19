// src/justica/reponderacao.ts
export interface ExemploRotulado { grupo: string; rotulo: 0 | 1 }

/** Peso por chave `${grupo}|${rotulo}`: P(grupo) * P(rótulo) / P(grupo, rótulo). Nomes de grupo não podem conter '|'. */
export function pesosDeReponderacao(rs: ExemploRotulado[]): Map<string, number> {
  const n = rs.length;
  if (n === 0) throw new Error('Sem exemplos');
  const cg = new Map<string, number>(), cy = new Map<number, number>(), cgy = new Map<string, number>();
  for (const r of rs) {
    if (r.grupo.includes('|')) throw new Error("Nome de grupo não pode conter '|'");
    cg.set(r.grupo, (cg.get(r.grupo) ?? 0) + 1);
    cy.set(r.rotulo, (cy.get(r.rotulo) ?? 0) + 1);
    const k = `${r.grupo}|${r.rotulo}`;
    cgy.set(k, (cgy.get(k) ?? 0) + 1);
  }
  const pesos = new Map<string, number>();
  for (const [k, c] of cgy) {
    const [g, y] = k.split('|');
    pesos.set(k, ((cg.get(g)! / n) * (cy.get(Number(y))! / n)) / (c / n));
  }
  return pesos;
}
