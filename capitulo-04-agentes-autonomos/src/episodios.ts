// src/episodios.ts
import type { LLM } from './llm.js';
import { MemoriaLonga } from './memoria.js';

export async function registrarEpisodio(llm: LLM, mem: MemoriaLonga, usuario: string, tarefa: string, historico: string, sucesso: boolean) {
  const r = await llm.chat([
    { role: 'system', content: 'Você analisa a execução de um agente. Escreva UMA lição curta, genérica e acionável para tarefas parecidas (máx. 200 caracteres). Se não houver lição útil, responda exatamente NENHUMA.' },
    { role: 'user', content: `Tarefa: ${tarefa}\nResultado: ${sucesso ? 'sucesso' : 'falha'}\nHistórico resumido:\n${historico.slice(0, 3000)}` }
  ]);
  const licao = r.content.trim();
  if (licao && licao !== 'NENHUMA') await mem.lembrar(usuario, `[lição] Tarefa: ${tarefa} | ${sucesso ? 'deu certo' : 'deu errado'} | ${licao}`);
}
