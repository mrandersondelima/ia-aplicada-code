// src/seguranca/pseudonimizacao.ts
export interface Mapa { [token: string]: string }

const PADROES: { tipo: string; re: RegExp }[] = [
  { tipo: 'CPF', re: /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g },
  { tipo: 'EMAIL', re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  { tipo: 'TEL', re: /\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/g }
];

/** Troca dados pessoais por tokens reversíveis. O mapa NUNCA vai ao modelo. */
export function pseudonimizar(texto: string): { texto: string; mapa: Mapa } {
  const mapa: Mapa = {};
  let n = 0;
  let saida = texto;
  for (const { tipo, re } of PADROES) {
    saida = saida.replace(re, valor => {
      const existente = Object.entries(mapa).find(([, v]) => v === valor);
      if (existente) return existente[0];
      const token = `[${tipo}_${++n}]`;
      mapa[token] = valor;
      return token;
    });
  }
  return { texto: saida, mapa };
}

export function restaurar(texto: string, mapa: Mapa): string {
  return Object.entries(mapa).reduce((t, [token, valor]) => t.split(token).join(valor), texto);
}

/** Detector simples de vazamento na saída: algum valor sensível conhecido apareceu? */
export function vazou(saida: string, mapa: Mapa): boolean {
  return Object.values(mapa).some(v => saida.includes(v));
}
// pseudonimizar('Meu CPF é 123.456.789-09 e meu e-mail é ana@x.com')
//  → texto: 'Meu CPF é [CPF_1] e meu e-mail é [EMAIL_2]'
