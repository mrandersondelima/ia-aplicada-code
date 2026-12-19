// src/avaliacao/executar.ts
import type { ModeloChat } from '../lora/cliente-local.js';
import { avaliarExtracao, type Extracao, type ResultadoItem } from './metricas.js';

export interface ItemTeste { id: string; texto: string; esperado: Extracao; fatia?: string }
export interface SaidaItem extends ResultadoItem { id: string; fatia?: string; ms: number; tokensEntrada: number; tokensSaida: number; erroChamada?: string }

export async function executarTeste(modelo: ModeloChat, system: string, itens: ItemTeste[], concorrencia = 4): Promise<SaidaItem[]> {
  const saidas: SaidaItem[] = new Array(itens.length);
  let proximo = 0;
  async function trabalhador() {
    for (;;) {
      const i = proximo++;
      if (i >= itens.length) return;
      const it = itens[i], t0 = Date.now();
      try {
        const r = await modelo.chat([{ role: 'system', content: system }, { role: 'user', content: it.texto }]);
        saidas[i] = { id: it.id, fatia: it.fatia, ...avaliarExtracao(it.esperado, r.conteudo), ms: Date.now() - t0, tokensEntrada: r.tokensEntrada, tokensSaida: r.tokensSaida };
      } catch (e) {
        // Falha de chamada conta como saída inválida: o sistema real também falharia
        saidas[i] = { id: it.id, fatia: it.fatia, ...avaliarExtracao(it.esperado, ''), ms: Date.now() - t0, tokensEntrada: 0, tokensSaida: 0, erroChamada: (e as Error).message };
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concorrencia, itens.length) }, trabalhador));
  return saidas;
}

export function percentil(valores: number[], p: number): number {
  if (valores.length === 0) return 0;
  const v = [...valores].sort((a, b) => a - b);
  return v[Math.min(v.length - 1, Math.max(0, Math.ceil((p / 100) * v.length) - 1))];
}

export function relatorioPorFatia(saidas: SaidaItem[]) {
  const grupos = new Map<string, SaidaItem[]>();
  for (const s of saidas) { const k = s.fatia ?? 'geral'; (grupos.get(k) ?? grupos.set(k, []).get(k)!).push(s); }
  return [...grupos].map(([fatia, v]) => ({ fatia, n: v.length, exato: v.filter(x => x.exato).length / v.length, jsonValido: v.filter(x => x.valido).length / v.length }));
}
