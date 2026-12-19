// src/legal/lgpd.ts
export type BaseLegal =
  | 'consentimento' | 'obrigacao_legal' | 'contrato' | 'processo' | 'vida'
  | 'saude' | 'legitimo_interesse' | 'protecao_credito' | 'politicas_publicas' | 'pesquisa';

export interface Tratamento {
  nome: string;
  finalidade: string;
  baseLegal?: BaseLegal;
  categoriasDados: string[];
  sensivel: boolean;
  envolveCriancas: boolean;
  decisaoAutomatizada: boolean;
  transferenciaInternacional: boolean;
  mecanismoTransferencia?: string;
  retencaoDias?: number;
  temRIPD: boolean;
  testeLegitimoInteresseFeito?: boolean;
  canalDeRevisao?: boolean;
}

/** Lista de lacunas a levar ao jurídico e ao encarregado. NÃO é parecer jurídico. */
export function lacunasLGPD(t: Tratamento): string[] {
  const l: string[] = [];
  if (!t.finalidade.trim()) l.push('Finalidade não informada');
  if (!t.baseLegal) l.push('Base legal não definida');
  if (t.baseLegal === 'legitimo_interesse' && !t.testeLegitimoInteresseFeito) l.push('Legítimo interesse sem teste de balanceamento documentado');
  if (t.sensivel && t.baseLegal === 'legitimo_interesse') l.push('Dado sensível não se apoia em legítimo interesse; revisar hipótese do art. 11');
  if (t.envolveCriancas && t.baseLegal === 'consentimento') l.push('Crianças: verificar consentimento específico de responsável (art. 14)');
  if (t.envolveCriancas && t.baseLegal !== 'consentimento') l.push('Crianças: documentar o melhor interesse e a hipótese aplicável (art. 14)');
  if (t.retencaoDias === undefined) l.push('Prazo de retenção não definido');
  if (t.decisaoAutomatizada && !t.canalDeRevisao) l.push('Decisão automatizada sem canal de revisão (art. 20)');
  if (t.transferenciaInternacional && !t.mecanismoTransferencia) l.push('Transferência internacional sem mecanismo definido (arts. 33 a 36)');
  if ((t.sensivel || t.decisaoAutomatizada || t.envolveCriancas) && !t.temRIPD) l.push('Tratamento de risco sem RIPD');
  return l;
}
