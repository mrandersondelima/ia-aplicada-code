// src/multi/grupo.ts
import type { LLM } from '../llm.js';
import type { Agente } from './agente.js';
export async function conversaEmGrupo(llm: LLM, participantes: Agente[], tema: string, maxTurnos = 8) {
  const sala: string[] = [`[tema] ${tema}`];
  let falantes = 0;
  for (let t = 0; t < maxTurnos; t++) {
    const a = participantes[t % participantes.length];                    // moderador simples: rodízio
    const fala = await a.agir('Contribua com UMA ideia nova, em até 3 frases, sem repetir o que já foi dito. Se concordar com tudo e nada falta, responda exatamente PRONTO.', sala.join('\n'));
    sala.push(`[${a.nome}] ${fala}`);
    falantes = fala.trim() === 'PRONTO' ? falantes + 1 : 0;
    if (falantes >= participantes.length) break;                           // todos disseram PRONTO: consenso
  }
  return sala;
}
