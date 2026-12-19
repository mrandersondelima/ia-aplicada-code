// src/dados/limpeza.ts
export function normalizarTexto(t: string): string {
  return t.normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')          // caracteres invisíveis
    .replace(/<[^>]+>/g, ' ')                       // restos de HTML
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Remove linhas citadas ("> ...") e tudo a partir de uma assinatura típica. */
export function removerCitacaoEAssinatura(t: string): string {
  const saida: string[] = [];
  for (const linha of t.split('\n')) {
    if (/^\s*>/.test(linha)) continue;
    if (/^(--\s*$|enviado do meu|atenciosamente|att\.?,?\s*$)/i.test(linha.trim())) break;
    saida.push(linha);
  }
  return saida.join('\n').trim();
}

export const estimarTokens = (t: string) => Math.ceil(t.length / 3.5);       // aproximação para português; use o tokenizador do provedor para valores exatos

export function dentroDoTamanho(t: string, min: number, max: number): boolean {
  const n = estimarTokens(t);
  return n >= min && n <= max;
}
