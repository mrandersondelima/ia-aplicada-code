// src/projeto/sintetico.ts
import type { ModeloChat } from '../lora/cliente-local.js';
import type { Extracao } from '../avaliacao/metricas.js';

export interface ExemploRotulado { texto: string; rotulo: Extracao }
export interface ExemploSintetico extends ExemploRotulado { origem: 'sintetico'; revisado: boolean }

/** Pede variações de um exemplo real. Devolve [] se a resposta não for um array JSON de textos. Tudo sai como não revisado. */
export async function gerarVariacoes(gerador: ModeloChat, exemplo: ExemploRotulado, n: number): Promise<ExemploSintetico[]> {
  const r = await gerador.chat([
    { role: 'system', content: 'Você escreve variações realistas de mensagens de clientes de uma loja online brasileira. Responda apenas com um array JSON de textos.' },
    { role: 'user', content: `Escreva ${n} variações da mensagem abaixo, mantendo exatamente o mesmo significado (mesmo tipo, mesmo pedido, mesma urgência). Mude vocabulário, tamanho e registro (formal, informal, com erros de digitação).\n\nMensagem: ${exemplo.texto}` }
  ]);
  let arr: unknown;
  try { arr = JSON.parse(r.conteudo.trim()); } catch { return []; }
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    .slice(0, n)
    .map(texto => ({ texto: texto.trim(), rotulo: exemplo.rotulo, origem: 'sintetico' as const, revisado: false }));
}
