// packages/core/src/rag/chunking.ts
export interface OpcoesChunk { tamanho: number; sobreposicao: number }

/** Janela deslizante por caracteres. Ex.: texto de 1000, tamanho 400, sobreposição 100 => [0,400) [300,700) [600,1000). */
export function dividirPorJanela(texto: string, { tamanho, sobreposicao }: OpcoesChunk): string[] {
  if (tamanho <= 0) throw new Error('tamanho deve ser positivo');
  if (sobreposicao < 0 || sobreposicao >= tamanho) throw new Error('sobreposicao deve estar em [0, tamanho)');
  const t = texto.trim();
  if (t.length === 0) return [];
  const saida: string[] = [];
  let inicio = 0;
  while (true) {
    const fim = Math.min(inicio + tamanho, t.length);
    saida.push(t.slice(inicio, fim));
    if (fim >= t.length) break;
    inicio = fim - sobreposicao;
  }
  return saida;
}

/** Agrupa parágrafos até `tamanho`; parágrafos maiores que isso caem na janela deslizante. */
export function dividirPorParagrafos(texto: string, op: OpcoesChunk): string[] {
  const paragrafos = texto.split(/\n\s*\n/).map(p => p.trim()).filter(p => p.length > 0);
  const saida: string[] = [];
  let atual = '';
  const fechar = () => { if (atual) { saida.push(atual); atual = ''; } };
  for (const p of paragrafos) {
    if (p.length > op.tamanho) {
      fechar();
      saida.push(...dividirPorJanela(p, op));
    } else if (atual && atual.length + 2 + p.length > op.tamanho) {
      fechar();
      atual = p;
    } else {
      atual = atual ? `${atual}\n\n${p}` : p;
    }
  }
  fechar();
  return saida;
}

/** Prefixa o título para dar contexto ao trecho (melhora a recuperação). */
export const comContexto = (titulo: string, trecho: string) => `[${titulo}]\n${trecho}`;
