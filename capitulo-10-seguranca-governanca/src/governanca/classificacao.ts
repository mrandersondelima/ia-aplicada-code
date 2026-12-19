// src/governanca/classificacao.ts
export type NivelRisco = 'proibido' | 'alto' | 'transparencia' | 'minimo';
export type DominioSensivel = 'credito' | 'emprego' | 'educacao' | 'saude' | 'seguranca_publica' | 'servicos_essenciais' | 'justica';

export interface Caracteristicas {
  pontuacaoSocialOuManipulacao: boolean;      // pontua pessoas por comportamento social ou manipula de forma danosa
  dominios: DominioSensivel[];                // domínios de alto risco em que o sistema decide ou influencia decisões
  interageComPessoas: boolean;                // chatbot, assistente
  geraConteudoSintetico: boolean;             // texto, imagem, áudio ou vídeo gerados
  usaDadosSensiveis: boolean;                 // dados pessoais sensíveis (LGPD)
  humanoNoCircuito: boolean;                  // pessoa revisa antes de a decisão produzir efeito
}

export interface Classificacao { nivel: NivelRisco; motivos: string[]; fatoresDeAtencao: string[] }

export function classificar(c: Caracteristicas): Classificacao {
  const motivos: string[] = [], atencao: string[] = [];
  if (c.usaDadosSensiveis) atencao.push('Usa dados pessoais sensíveis: base legal mais restrita e avaliação de impacto à proteção de dados');
  if (c.pontuacaoSocialOuManipulacao) return { nivel: 'proibido', motivos: ['Prática de pontuação social ou manipulação danosa'], fatoresDeAtencao: atencao };
  if (c.dominios.length > 0) {
    motivos.push(`Domínio de alto risco: ${c.dominios.join(', ')}`);
    if (!c.humanoNoCircuito) atencao.push('Decisão sem revisão humana: direito de revisão e explicação têm de ser garantidos de outra forma');
    return { nivel: 'alto', motivos, fatoresDeAtencao: atencao };
  }
  if (c.interageComPessoas) motivos.push('Interage diretamente com pessoas: avisar que é IA');
  if (c.geraConteudoSintetico) motivos.push('Gera conteúdo sintético: marcar e rotular');
  if (motivos.length > 0) return { nivel: 'transparencia', motivos, fatoresDeAtencao: atencao };
  return { nivel: 'minimo', motivos: ['Sem domínio sensível, sem interação direta nem geração de conteúdo'], fatoresDeAtencao: atencao };
}

export const ARTEFATOS_EXIGIDOS: Record<NivelRisco, string[]> = {
  proibido: [],
  alto: ['avaliacao_de_impacto', 'cartao_do_modelo', 'teste_de_vies', 'plano_de_supervisao_humana', 'relatorio_de_seguranca', 'plano_de_monitoramento', 'base_legal_lgpd', 'plano_de_incidentes', 'aprovacao_do_comite'],
  transparencia: ['cartao_do_modelo', 'aviso_ao_usuario', 'relatorio_de_seguranca', 'plano_de_monitoramento'],
  minimo: ['cartao_do_modelo']
};

/** Artefatos que ainda faltam para aprovar. Para sistemas proibidos, nunca há aprovação. */
export function pendencias(nivel: NivelRisco, entregues: string[]): string[] | 'nao_aprovavel' {
  if (nivel === 'proibido') return 'nao_aprovavel';
  return ARTEFATOS_EXIGIDOS[nivel].filter(a => !entregues.includes(a));
}
