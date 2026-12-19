// src/explicabilidade/logistica.ts
export interface ModeloLogistico { intercepto: number; coef: Record<string, number> }
export type Instancia = Record<string, number>;

const sigmoide = (z: number) => 1 / (1 + Math.exp(-z));

export function logit(m: ModeloLogistico, x: Instancia): number {
  let z = m.intercepto;
  for (const [k, b] of Object.entries(m.coef)) {
    if (!(k in x)) throw new Error(`Atributo ausente: ${k}`);
    z += b * x[k];
  }
  return z;
}
export const probabilidade = (m: ModeloLogistico, x: Instancia) => sigmoide(logit(m, x));

export interface Contribuicao { atributo: string; valor: number; contribuicao: number }

/** Contribuição de cada atributo em relação a um perfil de referência (por exemplo, a média da base). Ordenadas por impacto absoluto. */
export function contribuicoes(m: ModeloLogistico, x: Instancia, referencia: Instancia): Contribuicao[] {
  return Object.entries(m.coef)
    .map(([k, b]) => ({ atributo: k, valor: x[k], contribuicao: b * (x[k] - referencia[k]) }))
    .sort((a, b) => Math.abs(b.contribuicao) - Math.abs(a.contribuicao));
}

/** As N principais razões que empurram NA DIREÇÃO da decisão negativa (contribuição positiva para o risco). */
export const razoesPrincipais = (m: ModeloLogistico, x: Instancia, ref: Instancia, n = 2) =>
  contribuicoes(m, x, ref).filter(c => c.contribuicao > 0).slice(0, n);

export interface LimiteAtributo { min: number; max: number; inteiro?: boolean; acionavel: boolean }
export interface Contrafactual { atributo: string; de: number; para: number; acionavel: boolean }

/** Mudança MÍNIMA em UM atributo para levar o logit ao alvo (por padrão 0, ou seja, probabilidade 0,5). Descarta o que sai dos limites do atributo. */
export function contrafactuaisUnicos(m: ModeloLogistico, x: Instancia, limites: Record<string, LimiteAtributo>, alvoLogit = 0): Contrafactual[] {
  const z = logit(m, x);
  if (z <= alvoLogit) return [];
  const saida: Contrafactual[] = [];
  for (const [k, b] of Object.entries(m.coef)) {
    const lim = limites[k];
    if (b === 0 || !lim) continue;
    let novo = x[k] - (z - alvoLogit) / b;
    if (lim.inteiro) novo = b > 0 ? Math.floor(novo) : Math.ceil(novo);
    if (novo < lim.min || novo > lim.max) continue;
    saida.push({ atributo: k, de: x[k], para: novo, acionavel: lim.acionavel });
  }
  return saida.sort((a, b) => Number(b.acionavel) - Number(a.acionavel) || Math.abs(a.para - a.de) - Math.abs(b.para - b.de));
}

const TEXTOS: Record<string, string> = {
  atrasos_12m: 'atrasos de pagamento nos últimos 12 meses',
  utilizacao: 'alto uso do limite de crédito',
  renda_k: 'renda informada',
  anos: 'pouco tempo de relacionamento'
};
export function mensagemDeNegacao(razoes: Contribuicao[]): string {
  const motivos = razoes.map(r => TEXTOS[r.atributo] ?? r.atributo);
  if (motivos.length === 0) return 'Sua solicitação não pôde ser aprovada no momento.';
  return `Sua solicitação não pôde ser aprovada. Os fatores que mais pesaram foram: ${motivos.join(' e ')}. Você pode pedir a revisão por uma pessoa pelo nosso atendimento.`;
}
