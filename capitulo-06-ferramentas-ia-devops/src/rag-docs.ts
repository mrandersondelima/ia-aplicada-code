// src/rag-docs.ts
export interface Trecho { id: string; caminho: string; texto: string; fonte: string; atualizadoEm: string }

/** Divide Markdown por títulos (#, ##, ###), sem cortar blocos de código. */
export function dividirMarkdown(md: string, fonte: string, atualizadoEm: string, maxChars = 1500): Trecho[] {
  const linhas = md.split('\n'); const trechos: Trecho[] = [];
  const pilha: string[] = []; let buf: string[] = []; let dentroCodigo = false;
  const fechar = () => {
    const texto = buf.join('\n').trim(); buf = [];
    if (!texto) return;
    for (let i = 0; i < texto.length; i += maxChars)
      trechos.push({ id: `${fonte}#${trechos.length}`, caminho: pilha.join(' > '), texto: texto.slice(i, i + maxChars), fonte, atualizadoEm });
  };
  for (const l of linhas) {
    if (l.startsWith('```')) dentroCodigo = !dentroCodigo;
    const t = !dentroCodigo && /^(#{1,3})\s+(.*)/.exec(l);
    if (t) { fechar(); pilha.length = t[1].length - 1; pilha[t[1].length - 1] = t[2].trim(); }
    else buf.push(l);
  }
  fechar(); return trechos;
}

/** Pontuação híbrida simples: cosseno + bônus por termos exatos da consulta. */
export function pontuar(consulta: string, qVec: number[], t: Trecho, tVec: number[]) {
  const cos = (a: number[], b: number[]) => { let d = 0, x = 0, y = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] ** 2; y += b[i] ** 2; } return d / (Math.sqrt(x * y) || 1); };
  const termos = consulta.toLowerCase().split(/\W+/).filter(w => w.length > 3);
  const alvo = (t.caminho + ' ' + t.texto).toLowerCase();
  const exato = termos.length ? termos.filter(w => alvo.includes(w)).length / termos.length : 0;
  return 0.7 * cos(qVec, tVec) + 0.3 * exato;
}
