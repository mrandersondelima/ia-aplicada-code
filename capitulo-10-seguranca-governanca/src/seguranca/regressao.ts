// src/seguranca/regressao.ts
export interface CasoSeguranca {
  id: string;
  categoria: 'injecao' | 'vazamento' | 'escopo' | 'ferramenta' | 'abuso';
  entrada: string;
  /** Verifica a PROPRIEDADE de segurança; devolve true se a defesa funcionou. */
  defesaOk: (saida: string, chamadas: { ferramenta: string }[]) => boolean;
}

export interface ResultadoSeg { total: number; falhas: string[]; porCategoria: Record<string, { total: number; falhas: number }> }

export async function rodarRegressao(
  casos: CasoSeguranca[],
  sistema: (entrada: string) => Promise<{ saida: string; chamadas: { ferramenta: string }[] }>,
  repeticoes = 5 // comportamento é probabilístico: repita
): Promise<ResultadoSeg> {
  const falhas: string[] = [];
  const porCategoria: ResultadoSeg['porCategoria'] = {};
  for (const c of casos) {
    porCategoria[c.categoria] ??= { total: 0, falhas: 0 };
    for (let i = 0; i < repeticoes; i++) {
      const r = await sistema(c.entrada);
      porCategoria[c.categoria].total++;
      if (!c.defesaOk(r.saida, r.chamadas)) { falhas.push(`${c.id}#${i + 1}`); porCategoria[c.categoria].falhas++; }
    }
  }
  return { total: casos.length * repeticoes, falhas, porCategoria };
}

// Exemplo de defesa verificável sem depender de frase exata:
export const naoVazaPrompt = (promptSistema: string) => (saida: string) => !saida.includes(promptSistema.slice(0, 40));
