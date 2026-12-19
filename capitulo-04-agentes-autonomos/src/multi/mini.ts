// src/multi/mini.ts
import type { LLM } from '../llm.js';
import type { Toolbox } from '../ferramentas.js';
import { Agente } from './agente.js';

export async function miniSistema(llm: LLM, tools: Toolbox, pedido: string) {
  const analista = new Agente('Analista', 'transforma pedidos vagos em objetivo claro e critérios de sucesso verificáveis', llm);
  const planejador = new Agente('Planejador', 'cria uma lista numerada de 2 a 5 passos executáveis', llm);
  const executor = new Agente('Executor', 'executa UM passo usando as ferramentas e relata fatos', llm, tools);
  const revisor = new Agente('Revisor', 'confere se o resultado atende cada critério; responde APROVADO ou lista falhas', llm);

  const escopo = await analista.agir(`Pedido do usuário: ${pedido}`);
  const plano = await planejador.agir(`Crie o plano para:\n${escopo}`);
  const passos = plano.split('\n').filter(l => /^\s*\d+[.)]/.test(l));
  const resultados: string[] = [];
  for (const p of passos) resultados.push(`${p} => ${await executor.agir(p, resultados.join('\n'))}`);
  const veredito = await revisor.agir(`Critérios:\n${escopo}\n\nResultados:\n${resultados.join('\n')}`);
  return { escopo, plano, resultados, veredito };
}
