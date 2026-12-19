// src/avaliacao/metricas.ts
export const INVALIDO = '__invalido__';

export interface MatrizConfusao { classes: string[]; colunas: string[]; m: number[][] }

/** Linhas: classes esperadas. Colunas: classes previstas mais uma coluna para saídas inválidas ou fora das classes. */
export function matrizDeConfusao(esperados: string[], previstos: string[], classes: string[]): MatrizConfusao {
  if (esperados.length !== previstos.length) throw new Error('Listas de tamanhos diferentes');
  const colunas = [...classes, INVALIDO];
  const m = classes.map(() => colunas.map(() => 0));
  esperados.forEach((e, i) => {
    const l = classes.indexOf(e);
    if (l < 0) throw new Error(`Classe esperada desconhecida: ${e}`);
    const c = classes.indexOf(previstos[i]);
    m[l][c < 0 ? classes.length : c]++;
  });
  return { classes, colunas, m };
}

export interface MetricasClasse { classe: string; tp: number; suporte: number; previstos: number; precisao: number; revocacao: number; f1: number }

export function metricasPorClasse(mc: MatrizConfusao): MetricasClasse[] {
  return mc.classes.map((classe, k) => {
    const tp = mc.m[k][k];
    const suporte = mc.m[k].reduce((a, b) => a + b, 0);
    const previstos = mc.m.reduce((s, linha) => s + linha[k], 0);
    const precisao = previstos === 0 ? 0 : tp / previstos;
    const revocacao = suporte === 0 ? 0 : tp / suporte;
    const f1 = precisao + revocacao === 0 ? 0 : (2 * precisao * revocacao) / (precisao + revocacao);
    return { classe, tp, suporte, previstos, precisao, revocacao, f1 };
  });
}

export function resumo(ms: MetricasClasse[]) {
  const total = ms.reduce((s, x) => s + x.suporte, 0);
  return {
    acuracia: total === 0 ? 0 : ms.reduce((s, x) => s + x.tp, 0) / total,
    f1Macro: ms.reduce((s, x) => s + x.f1, 0) / ms.length,
    f1Ponderado: total === 0 ? 0 : ms.reduce((s, x) => s + x.f1 * x.suporte, 0) / total
  };
}

export function normalizar(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/** F1 de sobreposição de palavras (com multiplicidade) entre o texto esperado e o obtido. */
export function f1DeTokens(esperado: string, obtido: string): number {
  const a = normalizar(esperado).split(' ').filter(Boolean);
  const b = normalizar(obtido).split(' ').filter(Boolean);
  if (a.length === 0 && b.length === 0) return 1;
  if (a.length === 0 || b.length === 0) return 0;
  const cont = new Map<string, number>();
  for (const t of a) cont.set(t, (cont.get(t) ?? 0) + 1);
  let comum = 0;
  for (const t of b) { const n = cont.get(t) ?? 0; if (n > 0) { comum++; cont.set(t, n - 1); } }
  if (comum === 0) return 0;
  const p = comum / b.length, r = comum / a.length;
  return (2 * p * r) / (p + r);
}

export interface Extracao { tipo: string; pedido: string; urgencia: string }
export interface ResultadoItem { valido: boolean; tipoOk: boolean; urgenciaOk: boolean; pedidoF1: number; exato: boolean; previstoTipo: string }

/** Avalia a saída bruta do modelo (texto) contra o gabarito. Saída que não é JSON de esquema válido conta como erro total. */
export function avaliarExtracao(esperado: Extracao, bruto: string): ResultadoItem {
  let o: unknown;
  try { o = JSON.parse(bruto.trim()); } catch { o = null; }
  const ok = typeof o === 'object' && o !== null && ['tipo', 'pedido', 'urgencia'].every(k => typeof (o as Record<string, unknown>)[k] === 'string');
  if (!ok) return { valido: false, tipoOk: false, urgenciaOk: false, pedidoF1: 0, exato: false, previstoTipo: INVALIDO };
  const x = o as Extracao;
  const tipoOk = x.tipo === esperado.tipo, urgenciaOk = x.urgencia === esperado.urgencia;
  const pedidoF1 = f1DeTokens(esperado.pedido, x.pedido);
  return { valido: true, tipoOk, urgenciaOk, pedidoF1, exato: tipoOk && urgenciaOk && normalizar(esperado.pedido) === normalizar(x.pedido), previstoTipo: x.tipo };
}
