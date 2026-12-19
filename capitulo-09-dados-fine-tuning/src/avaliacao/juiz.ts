// src/avaliacao/juiz.ts
export type Veredito = 'A' | 'B' | 'empate';
export type Juiz = (pedidoDoCliente: string, respostaA: string, respostaB: string) => Promise<Veredito>;
export interface ResultadoPar { pedido: string; vencedor: 'candidato' | 'base' | 'empate'; inconsistente: boolean }

/** Compara duas respostas duas vezes, trocando a ordem. Se o juiz mudar de lado ao trocar, é viés de posição: conta como empate. */
export async function compararComTroca(juiz: Juiz, pedido: string, base: string, candidato: string): Promise<ResultadoPar> {
  const v1 = await juiz(pedido, base, candidato);      // base é A
  const v2 = await juiz(pedido, candidato, base);      // candidato é A
  const g1 = v1 === 'A' ? 'base' : v1 === 'B' ? 'candidato' : 'empate';
  const g2 = v2 === 'A' ? 'candidato' : v2 === 'B' ? 'base' : 'empate';
  return g1 === g2 ? { pedido, vencedor: g1, inconsistente: false } : { pedido, vencedor: 'empate', inconsistente: true };
}

/** Taxa de vitória do candidato, contando empate como meia vitória. */
export function taxaDeVitoria(rs: ResultadoPar[]) {
  const n = rs.length;
  if (n === 0) throw new Error('Sem comparações');
  const v = rs.filter(r => r.vencedor === 'candidato').length, e = rs.filter(r => r.vencedor === 'empate').length;
  return { taxa: (v + 0.5 * e) / n, vitorias: v, empates: e, derrotas: n - v - e, inconsistentes: rs.filter(r => r.inconsistente).length / n };
}

export const RUBRICA_JUIZ = `Você avalia respostas de atendimento da Loja Mais.
Critérios: tom cordial e direto; não inventa políticas, prazos ou preços; responde o que foi perguntado; é concisa.
Você receberá o pedido do cliente e duas respostas (A e B). Escolha a melhor.
Responda apenas com JSON: {"melhor": "A" | "B" | "empate", "motivo": "uma frase"}.`;
