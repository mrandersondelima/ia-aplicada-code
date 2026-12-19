// src/justica/metricas.ts
export interface Registro { grupo: string; real: 0 | 1; previsto: 0 | 1 }
export interface MetricasGrupo { grupo: string; n: number; taxaBase: number; taxaSelecao: number; tpr: number; fpr: number; precisao: number }

const razao = (a: number, b: number) => (b === 0 ? 0 : a / b);

export function metricasPorGrupo(rs: Registro[]): MetricasGrupo[] {
  const grupos = [...new Set(rs.map(r => r.grupo))];
  return grupos.map(g => {
    const x = rs.filter(r => r.grupo === g);
    const vp = x.filter(r => r.real === 1 && r.previsto === 1).length;
    const fp = x.filter(r => r.real === 0 && r.previsto === 1).length;
    const fn = x.filter(r => r.real === 1 && r.previsto === 0).length;
    const vn = x.filter(r => r.real === 0 && r.previsto === 0).length;
    return { grupo: g, n: x.length, taxaBase: razao(vp + fn, x.length), taxaSelecao: razao(vp + fp, x.length), tpr: razao(vp, vp + fn), fpr: razao(fp, fp + vn), precisao: razao(vp, vp + fp) };
  });
}

/** Compara um grupo com o de referência (normalmente o mais favorecido). */
export function comparar(ref: MetricasGrupo, outro: MetricasGrupo) {
  return {
    diferencaSelecao: outro.taxaSelecao - ref.taxaSelecao,
    razaoImpacto: razao(outro.taxaSelecao, ref.taxaSelecao),
    diferencaTPR: outro.tpr - ref.tpr,
    diferencaFPR: outro.fpr - ref.fpr,
    diferencaPrecisao: outro.precisao - ref.precisao
  };
}

export const passaQuatroQuintos = (razaoImpacto: number) => razaoImpacto >= 0.8;

// Aproximação clássica (Abramowitz e Stegun) da função de distribuição normal padrão
function cdfNormal(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/** Teste z para a diferença entre duas proporções (bilateral). */
export function testeDeDuasProporcoes(s1: number, n1: number, s2: number, n2: number) {
  if (n1 === 0 || n2 === 0) throw new Error('Grupos vazios');
  const p1 = s1 / n1, p2 = s2 / n2, p = (s1 + s2) / (n1 + n2);
  const ep = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n2));
  if (ep === 0) return { z: 0, pValor: 1 };
  const z = (p2 - p1) / ep;
  return { z, pValor: Math.min(1, 2 * (1 - cdfNormal(Math.abs(z)))) };   // a aproximação tem erro de ~1e-7: sem o min, z = 0 daria 1,0000003
}
