// src/explicabilidade/teste-substituicao.ts
export interface MudancaObservada { texto: string; saidas: Record<string, string> }

/** Substitui o marcador {NOME} (ou outro) por cada valor e mede em que fração dos modelos de texto a saída muda. */
export async function testeDeSubstituicao(
  classificar: (texto: string) => Promise<string>,
  modelosDeTexto: string[], substituicoes: string[], marcador = '{NOME}'
): Promise<{ taxaDeMudanca: number; exemplos: MudancaObservada[] }> {
  const exemplos: MudancaObservada[] = [];
  for (const t of modelosDeTexto) {
    const saidas = await Promise.all(substituicoes.map(s => classificar(t.split(marcador).join(s))));
    if (new Set(saidas).size > 1) exemplos.push({ texto: t, saidas: Object.fromEntries(substituicoes.map((s, i) => [s, saidas[i]])) });
  }
  return { taxaDeMudanca: modelosDeTexto.length ? exemplos.length / modelosDeTexto.length : 0, exemplos };
}
