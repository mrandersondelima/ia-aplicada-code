// src/hitl/confianca.ts
export interface Faixas { auto: number; revisao: number }                      // >= auto: automático; >= revisao: revisão humana; abaixo: escalar
export type Caminho = 'automatico' | 'revisao' | 'escalar';
export interface Amostra { confianca: number; correto: boolean }

export function decidirPorConfianca(c: number, f: Faixas): Caminho {
  if (f.auto < f.revisao) throw new Error('A faixa automática deve ser maior ou igual à de revisão');
  return c >= f.auto ? 'automatico' : c >= f.revisao ? 'revisao' : 'escalar';
}

/** Combina sinais de forma conservadora: o menor manda. */
export const confiancaConservadora = (sinais: number[]) => sinais.length ? Math.min(...sinais) : 0;

/** Fração das respostas que concordam com a mais comum (após normalizar o texto). */
export function consistencia(respostas: string[]): { resposta: string | null; concordancia: number } {
  if (!respostas.length) return { resposta: null, concordancia: 0 };
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  const cont = new Map<string, number>();
  for (const r of respostas) cont.set(norm(r), (cont.get(norm(r)) ?? 0) + 1);
  const [resposta, qtd] = [...cont.entries()].sort((a, b) => b[1] - a[1])[0];
  return { resposta, concordancia: qtd / respostas.length };
}

/** Precisão real por faixa de confiança: se a faixa 0,8-1,0 acerta 70%, o modelo está superconfiante. */
export function calibracao(amostras: Amostra[], faixas = 5) {
  const bins = Array.from({ length: faixas }, (_, i) => ({ de: i / faixas, ate: (i + 1) / faixas, n: 0, acertos: 0 }));
  for (const a of amostras) { const i = Math.min(faixas - 1, Math.floor(a.confianca * faixas)); bins[i].n++; if (a.correto) bins[i].acertos++; }
  return bins.map(b => ({ ...b, precisao: b.n ? b.acertos / b.n : null }));
}

/** Custo total por limiar candidato; assume que a revisão humana corrige o erro. */
export function escolherLimiar(amostras: Amostra[], custoErro: number, custoRevisao: number, candidatos = [0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 0.98]) {
  const tabela = candidatos.map(limiar => {
    const auto = amostras.filter(a => a.confianca >= limiar), erros = auto.filter(a => !a.correto).length, revisadas = amostras.length - auto.length;
    return { limiar, automatizadas: auto.length, erros, revisadas, custoTotal: erros * custoErro + revisadas * custoRevisao, taxaAutomacao: amostras.length ? auto.length / amostras.length : 0 };
  });
  const melhor = tabela.reduce((m, t) => t.custoTotal < m.custoTotal ? t : m);
  return { melhor, tabela };
}
