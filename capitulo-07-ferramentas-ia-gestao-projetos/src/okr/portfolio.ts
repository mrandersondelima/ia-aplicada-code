// src/okr/portfolio.ts
export interface Iniciativa { id: string; nome: string; notas: { alinhamento: number; valor: number; risco: number; urgencia: number; esforco: number }; custo: number; pessoasMes: number; objetivos: string[]; dependeDe?: string[] }
export type Pesos = Record<keyof Iniciativa['notas'], number>;

export function pontuar(i: Iniciativa, pesos: Pesos): number {
  const soma = Object.values(pesos).reduce((s, v) => s + v, 0); if (Math.abs(soma - 1) > 1e-9) throw new Error(`Os pesos devem somar 1 (somam ${soma})`);
  for (const [k, v] of Object.entries(i.notas)) if (v < 1 || v > 5) throw new Error(`Nota fora de 1..5 em ${i.id}.${k}`);
  return +(Object.entries(pesos).reduce((s, [k, p]) => s + p * i.notas[k as keyof Iniciativa['notas']], 0)).toFixed(2);
}

/** Seleciona iniciativas por nota decrescente até esgotar orçamento e capacidade, respeitando dependências. */
export function selecionar(iniciativas: Iniciativa[], pesos: Pesos, orcamento: number, pessoasMesDisponiveis: number) {
  const pontuadas = iniciativas.map(i => ({ i, nota: pontuar(i, pesos) })).sort((a, b) => b.nota - a.nota || a.i.custo - b.i.custo);
  const escolhidas: typeof pontuadas = [], adiadas: { id: string; motivo: string }[] = []; let gasto = 0, pessoas = 0;
  const ids = new Set<string>();
  for (const p of pontuadas) {
    const faltam = (p.i.dependeDe ?? []).filter(d => !ids.has(d));
    if (faltam.length) { adiadas.push({ id: p.i.id, motivo: `depende de ${faltam.join(', ')} (não selecionada(s))` }); continue; }
    if (gasto + p.i.custo > orcamento) { adiadas.push({ id: p.i.id, motivo: 'estoura o orçamento' }); continue; }
    if (pessoas + p.i.pessoasMes > pessoasMesDisponiveis) { adiadas.push({ id: p.i.id, motivo: 'estoura a capacidade' }); continue; }
    escolhidas.push(p); gasto += p.i.custo; pessoas += p.i.pessoasMes; ids.add(p.i.id);
  }
  return { escolhidas: escolhidas.map(p => ({ id: p.i.id, nome: p.i.nome, nota: p.nota })), adiadas, gasto, pessoasMes: pessoas };
}
