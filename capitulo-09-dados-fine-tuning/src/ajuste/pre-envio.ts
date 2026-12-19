// src/ajuste/pre-envio.ts
import { lerJSONL } from '../dados/jsonl.js';
import { auditar } from '../dados/auditoria.js';
import { custoDeTreinoUSD } from '../fundamentos/custo-treino.js';

export async function validarAntesDeEnviar(caminho: string, o: { minExemplos: number; limiteTokens: number; epocas: number; usdPorMilhao: number }) {
  const brutos: unknown[] = [];
  for await (const l of lerJSONL(caminho)) { if ('erro' in l) throw new Error(`Linha ${l.linha} inválida: ${l.erro}`); brutos.push(l.valor); }
  const rel = auditar(brutos, o.limiteTokens);
  const problemas: string[] = [];
  if (rel.total < o.minExemplos) problemas.push(`Poucos exemplos (${rel.total} < ${o.minExemplos})`);
  if (rel.invalidos.length) problemas.push(`${rel.invalidos.length} exemplos inválidos (primeiro: linha ${rel.invalidos[0].indice + 1}: ${rel.invalidos[0].motivo})`);
  if (rel.acimaDoLimite.length) problemas.push(`${rel.acimaDoLimite.length} exemplos acima de ${o.limiteTokens} tokens`);
  const custoEstimadoUSD = custoDeTreinoUSD(rel.tokens.total * o.epocas, o.usdPorMilhao);
  if (problemas.length) throw new Error(problemas.join('\n'));
  return { ...rel, custoEstimadoUSD };
}
