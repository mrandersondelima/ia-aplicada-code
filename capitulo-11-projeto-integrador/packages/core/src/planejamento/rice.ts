// packages/core/src/planejamento/rice.ts
export interface Funcionalidade { nome: string; alcance: number; impacto: number; confianca: number; esforco: number }

export function rice(f: Funcionalidade): number {
  if (f.esforco <= 0) throw new Error('Esforço deve ser positivo');
  if (f.confianca < 0 || f.confianca > 1) throw new Error('Confiança deve estar entre 0 e 1');
  return (f.alcance * f.impacto * f.confianca) / f.esforco;
}

export function ordenarPorRice(fs: Funcionalidade[]): { nome: string; pontuacao: number }[] {
  return fs.map(f => ({ nome: f.nome, pontuacao: rice(f) })).sort((a, b) => b.pontuacao - a.pontuacao);
}
