// src/tools/cambio.ts
import * as z from 'zod/v4';
import type { Ferramenta } from '../ferramentas.js';
import { comRetry } from '../util.js';
import { DisjuntorDeCircuito } from '../guardrails.js';

const disjuntor = new DisjuntorDeCircuito(5, 60_000);
const Args = z.object({ de: z.string().length(3), para: z.string().length(3) });

export const cotacao: Ferramenta<typeof Args> = {
  nome: 'cotacao-moeda',
  descricao: 'Cotação atual entre duas moedas (códigos de 3 letras, ex.: USD e BRL). Somente leitura.',
  args: Args,
  async executar({ de, para }) {
    const url = `https://api.frankfurter.dev/v1/latest?base=${de.toUpperCase()}&symbols=${para.toUpperCase()}`;
    const j: any = await disjuntor.executar(() => comRetry(async () => {
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    }));
    const taxa = j.rates?.[para.toUpperCase()];
    if (typeof taxa !== 'number') throw new Error('Resposta da API sem a taxa esperada');
    return `1 ${de.toUpperCase()} = ${taxa} ${para.toUpperCase()} (data ${j.date})`;
  }
};
