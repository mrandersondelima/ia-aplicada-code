// src/plataforma/politicas.ts
export type Classificacao = 'publico' | 'interno' | 'confidencial' | 'pessoal';
export interface ContextoPolitica { equipe: string; ambiente: 'dev' | 'staging' | 'prod'; classificacao: Classificacao; provedor: string; modelo: string; ferramentas: string[]; maxTokensSaida: number; regiao: string }
export interface Regra { id: string; descricao: string; efeito: 'permitir' | 'negar'; quando: (c: ContextoPolitica) => boolean }
export interface DecisaoPolitica { permitido: boolean; motivos: string[]; versao: string }

export class ErroPolitica extends Error { constructor(readonly decisao: DecisaoPolitica) { super(`Bloqueado pela política: ${decisao.motivos.join('; ')}`); this.name = 'ErroPolitica'; } }

export class MotorDePoliticas {
  constructor(private regras: Regra[], readonly versao: string) {}
  /** "Negar" vence "permitir"; sem nenhuma regra de permissão, nega (negar por omissão). */
  avaliar(c: ContextoPolitica): DecisaoPolitica {
    const negacoes = this.regras.filter(r => r.efeito === 'negar' && r.quando(c));
    if (negacoes.length) return { permitido: false, motivos: negacoes.map(r => `${r.id}: ${r.descricao}`), versao: this.versao };
    const permissoes = this.regras.filter(r => r.efeito === 'permitir' && r.quando(c));
    if (!permissoes.length) return { permitido: false, motivos: ['Nenhuma regra permite esta operação (negar por omissão)'], versao: this.versao };
    return { permitido: true, motivos: permissoes.map(r => `${r.id}: ${r.descricao}`), versao: this.versao };
  }
}

const FERRAMENTAS_APROVADAS = ['consultar_pedido', 'abrir_chamado', 'reembolsar'];
export const REGRAS_LOJA: Regra[] = [
  { id: 'N1', efeito: 'negar', descricao: 'Dados pessoais só vão a provedores aprovados para dados pessoais', quando: c => c.classificacao === 'pessoal' && !['provedor-a-br'].includes(c.provedor) },
  { id: 'N2', efeito: 'negar', descricao: 'Dados confidenciais não saem da região permitida', quando: c => c.classificacao === 'confidencial' && c.regiao !== 'br' },
  { id: 'N3', efeito: 'negar', descricao: 'Em produção, apenas ferramentas aprovadas', quando: c => c.ambiente === 'prod' && c.ferramentas.some(f => !FERRAMENTAS_APROVADAS.includes(f)) },
  { id: 'N4', efeito: 'negar', descricao: 'Máximo de 2.000 tokens de saída por chamada', quando: c => c.maxTokensSaida > 2000 },
  { id: 'P1', efeito: 'permitir', descricao: 'Equipe de atendimento usa os modelos aprovados', quando: c => c.equipe === 'atendimento' && ['pequeno', 'medio', 'grande'].includes(c.modelo) }
];

/** PEP: envolve um LLM e consulta o motor antes de cada chamada. O contexto é definido por quem monta o serviço, não pelo modelo. */
import type { LLM } from '../kit/llm.js';
export function comPolitica(llm: LLM, motor: MotorDePoliticas, contexto: () => ContextoPolitica, aoDecidir?: (d: DecisaoPolitica, c: ContextoPolitica) => void): LLM {
  return { nome: `politica(${llm.nome})`, async chat(msgs, op) {
    const c = contexto(), d = motor.avaliar(c); aoDecidir?.(d, c);              // toda decisão pode ir para a trilha de auditoria
    if (!d.permitido) throw new ErroPolitica(d);
    return llm.chat(msgs, op);
  } };
}
