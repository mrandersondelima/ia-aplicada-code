// src/hitl/politica.ts
export type Decisao = 'automatico' | 'aprovacao' | 'aprovacao-dupla' | 'proibido';
export interface Acao { tipo: string; usuario: string; valorBRL?: number; reversivel: boolean; parametros: Record<string, unknown> }
export interface RegraPolitica { id: string; descricao: string; quando: (a: Acao) => boolean; decisao: Decisao }

export const POLITICA_LOJA: RegraPolitica[] = [
  { id: 'A1', descricao: 'Consulta e abertura de chamado são automáticas', quando: a => ['consultar_pedido', 'abrir_chamado'].includes(a.tipo), decisao: 'automatico' },
  { id: 'A2', descricao: 'Reembolso de até 50 é automático (limites tratados à parte)', quando: a => a.tipo === 'reembolsar' && (a.valorBRL ?? 0) <= 50, decisao: 'automatico' },
  { id: 'R1', descricao: 'Reembolso acima de 50 exige aprovação', quando: a => a.tipo === 'reembolsar' && (a.valorBRL ?? 0) > 50, decisao: 'aprovacao' },
  { id: 'R2', descricao: 'Reembolso acima de 500 exige aprovação dupla', quando: a => a.tipo === 'reembolsar' && (a.valorBRL ?? 0) > 500, decisao: 'aprovacao-dupla' },
  { id: 'R3', descricao: 'Alteração de cadastro exige aprovação', quando: a => a.tipo === 'alterar_cadastro', decisao: 'aprovacao' },
  { id: 'R4', descricao: 'Exclusão de conta exige aprovação dupla', quando: a => a.tipo === 'excluir_conta', decisao: 'aprovacao-dupla' },
  { id: 'R5', descricao: 'Ações irreversíveis (exceto reembolso, tratado acima) exigem aprovação', quando: a => !a.reversivel && a.tipo !== 'reembolsar', decisao: 'aprovacao' },
  { id: 'P1', descricao: 'Nunca permitir apagar a trilha de auditoria', quando: a => a.tipo === 'apagar_auditoria', decisao: 'proibido' }
];

const FORCA: Record<Decisao, number> = { automatico: 0, aprovacao: 1, 'aprovacao-dupla': 2, proibido: 3 };

/** Vale a regra MAIS restritiva. Se nenhuma regra se aplica, o padrão é pedir aprovação (negar por omissão). */
export function avaliarPolitica(a: Acao, regras: RegraPolitica[] = POLITICA_LOJA, padrao: Decisao = 'aprovacao'): { decisao: Decisao; regras: string[] } {
  const aplicaveis = regras.filter(r => r.quando(a));
  if (!aplicaveis.length) return { decisao: padrao, regras: [] };
  const decisao = aplicaveis.reduce<Decisao>((m, r) => FORCA[r.decisao] > FORCA[m] ? r.decisao : m, 'automatico');
  return { decisao, regras: aplicaveis.map(r => r.id) };
}
