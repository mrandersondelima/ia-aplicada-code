// src/legal/fornecedor.ts
export interface AvaliacaoFornecedor {
  nome: string;
  semTreinoComSeusDados: boolean;
  retencaoMaximaDias?: number;
  regiaoDeProcessamento?: string;
  listaSubprocessadores: boolean;
  acordoDeProcessamentoDeDados: boolean;
  notificaIncidentesEmHoras?: number;
  certificacoes: string[];
  indenizacaoPI: boolean;
  avisoDeDescontinuacaoDias?: number;
  direitoDeAuditoria: boolean;
}

export interface Resultado { bloqueantes: string[]; atencao: string[] }

export function avaliarFornecedor(a: AvaliacaoFornecedor, criterios = { incidenteMaxHoras: 72, descontinuacaoMinDias: 180 }): Resultado {
  const bloqueantes: string[] = [], atencao: string[] = [];
  if (!a.semTreinoComSeusDados) bloqueantes.push('Fornecedor pode treinar com seus dados');
  if (!a.acordoDeProcessamentoDeDados) bloqueantes.push('Sem acordo de processamento de dados');
  if (a.retencaoMaximaDias === undefined) atencao.push('Retenção não especificada');
  if (!a.regiaoDeProcessamento) atencao.push('Região de processamento não informada (transferência internacional?)');
  if (!a.listaSubprocessadores) atencao.push('Sem lista de subprocessadores');
  if (a.notificaIncidentesEmHoras === undefined) atencao.push('Prazo de notificação de incidentes não definido');
  else if (a.notificaIncidentesEmHoras > criterios.incidenteMaxHoras) atencao.push(`Notificação de incidentes em ${a.notificaIncidentesEmHoras}h (máximo desejado ${criterios.incidenteMaxHoras}h)`);
  if (a.certificacoes.length === 0) atencao.push('Sem certificações de segurança declaradas');
  if (!a.indenizacaoPI) atencao.push('Sem indenização de PI');
  if (a.avisoDeDescontinuacaoDias === undefined || a.avisoDeDescontinuacaoDias < criterios.descontinuacaoMinDias) atencao.push(`Aviso de descontinuação menor que ${criterios.descontinuacaoMinDias} dias ou não definido`);
  if (!a.direitoDeAuditoria) atencao.push('Sem direito de auditoria');
  return { bloqueantes, atencao };
}
