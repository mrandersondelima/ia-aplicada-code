// src/dossie/gerar.ts
import { Verificacao } from './consolidar.js';
import { MetricasGrupo, comparar, passaQuatroQuintos } from '../justica/metricas.js';
import { Indicadores, alertasDeCarimbo } from '../humano/supervisao.js';
import { Resultado as ResFornecedor } from '../legal/fornecedor.js';

export function verificacoesTriagem(entrada: {
  metricasA?: MetricasGrupo; metricasB?: MetricasGrupo;
  limiteDiferencaTPR: number;
  supervisao?: Indicadores;
  fornecedor?: ResFornecedor;
  invarianciaTaxa?: number; // % de decisões que mudam com a troca de nome (seção 10.3)
}): Verificacao[] {
  const vs: Verificacao[] = [];

  if (entrada.metricasA && entrada.metricasB) {
    const c = comparar(entrada.metricasA, entrada.metricasB);
    vs.push({ id: 'JUSTICA-4-5', area: 'justica', gravidade: 'bloqueante', descricao: 'Razão de impacto >= 0,80',
      status: passaQuatroQuintos(c.razaoImpacto) ? 'aprovado' : 'reprovado', detalhe: `razão ${c.razaoImpacto.toFixed(2)}` });
    vs.push({ id: 'JUSTICA-TPR', area: 'justica', gravidade: 'bloqueante', descricao: `Diferença absoluta de TPR <= ${entrada.limiteDiferencaTPR}`,
      status: Math.abs(c.diferencaTPR) <= entrada.limiteDiferencaTPR ? 'aprovado' : 'reprovado', detalhe: `diferença ${c.diferencaTPR.toFixed(3)}` });
  } else {
    vs.push({ id: 'JUSTICA-4-5', area: 'justica', gravidade: 'bloqueante', descricao: 'Razão de impacto >= 0,80', status: 'sem_evidencia' });
    vs.push({ id: 'JUSTICA-TPR', area: 'justica', gravidade: 'bloqueante', descricao: 'Igualdade de oportunidade', status: 'sem_evidencia' });
  }

  if (entrada.invarianciaTaxa === undefined) vs.push({ id: 'EXPL-SUBST', area: 'explicabilidade', gravidade: 'bloqueante', descricao: 'Teste de substituição de nomes', status: 'sem_evidencia' });
  else vs.push({ id: 'EXPL-SUBST', area: 'explicabilidade', gravidade: 'bloqueante', descricao: 'Menos de 2% das decisões mudam ao trocar o nome',
    status: entrada.invarianciaTaxa < 0.02 ? 'aprovado' : 'reprovado', detalhe: `${(entrada.invarianciaTaxa * 100).toFixed(1)}%` });

  if (!entrada.supervisao) vs.push({ id: 'HUM-SUPERVISAO', area: 'supervisao', gravidade: 'condicao', descricao: 'Supervisão humana medida', status: 'sem_evidencia' });
  else {
    const alertas = alertasDeCarimbo(entrada.supervisao);
    vs.push({ id: 'HUM-SUPERVISAO', area: 'supervisao', gravidade: 'condicao', descricao: 'Sem sinais de supervisão de fachada',
      status: alertas.length === 0 ? 'aprovado' : 'reprovado', detalhe: alertas.join('; ') || undefined });
  }

  if (!entrada.fornecedor) vs.push({ id: 'LEGAL-FORNECEDOR', area: 'legal', gravidade: 'bloqueante', descricao: 'Fornecedor avaliado', status: 'sem_evidencia' });
  else vs.push({ id: 'LEGAL-FORNECEDOR', area: 'legal', gravidade: 'bloqueante', descricao: 'Sem bloqueantes contratuais',
    status: entrada.fornecedor.bloqueantes.length === 0 ? 'aprovado' : 'reprovado', detalhe: entrada.fornecedor.bloqueantes.join('; ') || undefined });

  return vs;
}
