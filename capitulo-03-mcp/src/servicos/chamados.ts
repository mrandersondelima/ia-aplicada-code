// src/servicos/chamados.ts
export type Prioridade = 'baixa' | 'media' | 'alta';
export type Status = 'aberto' | 'em_andamento' | 'resolvido';
export interface Chamado {
  id: number; dono: string; titulo: string; descricao: string;
  prioridade: Prioridade; status: Status; criadoEm: string;
}

const chamados: Chamado[] = [
  { id: 1, dono: 'ana', titulo: 'Impressora offline', descricao: 'Sala 3', prioridade: 'media', status: 'aberto', criadoEm: '2026-12-01' },
  { id: 2, dono: 'bruno', titulo: 'VPN lenta', descricao: 'Desde segunda', prioridade: 'alta', status: 'em_andamento', criadoEm: '2026-12-03' }
];
let proximoId = 3;

export const servicoChamados = {
  listar(dono: string, status?: Status): Chamado[] {
    return chamados.filter(c => c.dono === dono && (!status || c.status === status));
  },
  obter(dono: string, id: number): Chamado | undefined {
    return chamados.find(c => c.id === id && c.dono === dono);   // dono errado => não existe
  },
  criar(dono: string, d: { titulo: string; descricao: string; prioridade: Prioridade }): Chamado {
    const c: Chamado = { id: proximoId++, dono, ...d, status: 'aberto', criadoEm: new Date().toISOString().slice(0, 10) };
    chamados.push(c);
    return c;
  },
  resolver(dono: string, id: number): Chamado | undefined {
    const c = this.obter(dono, id);
    if (c) c.status = 'resolvido';
    return c;
  }
};
