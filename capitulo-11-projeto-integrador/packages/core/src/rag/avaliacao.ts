// packages/core/src/rag/avaliacao.ts
export function recallEmK(posicoes: (number | null)[], k: number): number {
  if (posicoes.length === 0) throw new Error('Sem casos');
  return posicoes.filter(p => p !== null && p <= k).length / posicoes.length;
}
export function mrr(posicoes: (number | null)[]): number {
  if (posicoes.length === 0) throw new Error('Sem casos');
  return posicoes.reduce<number>((s, p) => s + (p === null ? 0 : 1 / p), 0) / posicoes.length;
}

export interface CasoDourado { pergunta: string; tituloEsperado?: string; palavrasChave?: string[]; semResposta?: boolean }

export interface RelatorioQualidade {
  casos: number; recall3: number | null; mrr: number | null;
  abstencaoCorreta: number | null;    // das perguntas sem resposta, quantas o sistema se absteve
  respostaComPalavras: number | null; // das respondíveis, quantas contêm todas as palavras-chave
}

export async function avaliar(
  casos: CasoDourado[],
  executar: (pergunta: string) => Promise<{ titulosRecuperados: string[]; resposta: { texto: string; abstencao: boolean } }>
): Promise<RelatorioQualidade> {
  const posicoes: (number | null)[] = [];
  let semResp = 0, semRespOk = 0, comPal = 0, comPalOk = 0;
  for (const c of casos) {
    const r = await executar(c.pergunta);
    if (c.semResposta) { semResp++; if (r.resposta.abstencao) semRespOk++; continue; }
    const i = c.tituloEsperado ? r.titulosRecuperados.indexOf(c.tituloEsperado) : -1;
    posicoes.push(i < 0 ? null : i + 1);
    if (c.palavrasChave?.length) {
      comPal++;
      const t = r.resposta.texto.toLowerCase();
      if (!r.resposta.abstencao && c.palavrasChave.every(p => t.includes(p.toLowerCase()))) comPalOk++;
    }
  }
  return {
    casos: casos.length,
    recall3: posicoes.length ? recallEmK(posicoes, 3) : null,
    mrr: posicoes.length ? mrr(posicoes) : null,
    abstencaoCorreta: semResp ? semRespOk / semResp : null,
    respostaComPalavras: comPal ? comPalOk / comPal : null
  };
}
