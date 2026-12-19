// src/multi/agente.ts
import type { LLM } from '../llm.js';
import { Toolbox } from '../ferramentas.js';
import { rodarAgente } from '../agente.js';

export class Agente {
  constructor(public nome: string, public papel: string, private llm: LLM, private tools = new Toolbox()) {}

  async agir(tarefa: string, contexto = ''): Promise<string> {
    const r = await rodarAgente(this.llm, this.tools, `${tarefa}${contexto ? `\n\nContexto:\n${contexto}` : ''}`, {
      sistema: `Você é ${this.nome}. Seu papel: ${this.papel}. Responda de forma objetiva e só dentro do seu papel.`, maxPassos: 5
    });
    return r.motivo === 'concluido' ? r.resposta : `[${this.nome} não concluiu: ${r.motivo}]`;
  }
}
