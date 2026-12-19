// src/tools/tarefas.ts
import * as z from 'zod/v4';
import type { Ferramenta } from '../ferramentas.js';

export interface Tarefa { id: number; titulo: string; status: 'pendente' | 'feita' | 'cancelada'; }
export class ListaDeTarefas {
  itens: Tarefa[] = []; private prox = 1;
  resumo() { return this.itens.map(t => `${t.id}. [${t.status}] ${t.titulo}`).join('\n') || '(vazia)'; }

  ferramentas(): Ferramenta<any>[] {
    const lista = this;
    return [
      { nome: 'criar-tarefa', descricao: 'Adiciona uma tarefa à lista de trabalho.', args: z.object({ titulo: z.string().min(3) }),
        executar: async ({ titulo }: any) => { lista.itens.push({ id: lista.prox++, titulo, status: 'pendente' }); return lista.resumo(); } },
      { nome: 'concluir-tarefa', descricao: 'Marca uma tarefa como feita, pelo id.', args: z.object({ id: z.number().int() }),
        executar: async ({ id }: any) => { const t = lista.itens.find(x => x.id === id); if (!t) throw new Error(`Tarefa ${id} não existe`); t.status = 'feita'; return lista.resumo(); } },
      { nome: 'cancelar-tarefa', descricao: 'Cancela uma tarefa que deixou de fazer sentido, pelo id.', args: z.object({ id: z.number().int() }),
        executar: async ({ id }: any) => { const t = lista.itens.find(x => x.id === id); if (!t) throw new Error(`Tarefa ${id} não existe`); t.status = 'cancelada'; return lista.resumo(); } }
    ];
  }
}
