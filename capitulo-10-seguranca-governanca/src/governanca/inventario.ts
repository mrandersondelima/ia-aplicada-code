// src/governanca/inventario.ts
import type { NivelRisco } from './classificacao.js';

export type EstadoSistema = 'proposto' | 'desenvolvimento' | 'producao' | 'desativado';
export interface SistemaIA {
  id: string; nome: string; dono: string; finalidade: string;
  modelo: string; origem: 'interno' | 'terceiro';
  dadosPessoais: boolean; dadosSensiveis: boolean;
  nivel: NivelRisco; estado: EstadoSistema;
  ultimaRevisao: string; proximaRevisao: string;      // datas ISO (aaaa-mm-dd)
  artefatos: string[];
}

export class Inventario {
  private itens = new Map<string, SistemaIA>();
  adicionar(s: SistemaIA) {
    if (this.itens.has(s.id)) throw new Error(`Sistema já registrado: ${s.id}`);
    if (s.nivel === 'proibido' && s.estado !== 'desativado' && s.estado !== 'proposto') throw new Error('Sistema de nível proibido não pode estar em desenvolvimento ou produção');
    this.itens.set(s.id, s);
  }
  obter(id: string) { const s = this.itens.get(id); if (!s) throw new Error(`Sistema inexistente: ${id}`); return s; }
  listar() { return [...this.itens.values()]; }
  /** Sistemas ativos cuja revisão está vencida em `hoje` (data ISO). */
  revisoesVencidas(hoje: string) { return this.listar().filter(s => s.estado !== 'desativado' && s.proximaRevisao < hoje); }
  /** Sistemas em produção com artefatos exigidos faltando. */
  producaoComPendencias(pend: (s: SistemaIA) => string[] | 'nao_aprovavel') {
    return this.listar().filter(s => s.estado === 'producao').map(s => ({ id: s.id, pendencias: pend(s) })).filter(x => x.pendencias === 'nao_aprovavel' || x.pendencias.length > 0);
  }
}
