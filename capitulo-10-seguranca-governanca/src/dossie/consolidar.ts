// src/dossie/consolidar.ts
export type Status = 'aprovado' | 'reprovado' | 'sem_evidencia';
export type Gravidade = 'bloqueante' | 'condicao' | 'informativo';

export interface Verificacao {
  id: string;           // ex.: 'JUSTICA-TPR'
  area: 'inventario' | 'explicabilidade' | 'justica' | 'supervisao' | 'seguranca' | 'legal' | 'custos';
  descricao: string;
  gravidade: Gravidade;
  status: Status;
  detalhe?: string;     // valor medido, link para evidência
}

export type Decisao = 'liberar' | 'liberar_com_condicoes' | 'nao_liberar';

export interface Parecer {
  sistema: string;
  decisao: Decisao;
  bloqueios: string[];
  condicoes: string[];
  semEvidencia: string[];
  resumo: Record<Status, number>;
}

/**
 * Regras:
 * - Qualquer verificação bloqueante reprovada OU sem evidência => não liberar.
 * - Senão, condições reprovadas ou sem evidência => liberar com condições.
 * - Senão => liberar.
 */
export function consolidar(sistema: string, vs: Verificacao[]): Parecer {
  const resumo: Record<Status, number> = { aprovado: 0, reprovado: 0, sem_evidencia: 0 };
  const bloqueios: string[] = [], condicoes: string[] = [], semEvidencia: string[] = [];
  for (const v of vs) {
    resumo[v.status]++;
    if (v.status === 'sem_evidencia') semEvidencia.push(v.id);
    if (v.status === 'aprovado' || v.gravidade === 'informativo') continue;
    const linha = `${v.id}: ${v.descricao}${v.detalhe ? ` (${v.detalhe})` : ''}`;
    if (v.gravidade === 'bloqueante') bloqueios.push(linha);
    else condicoes.push(linha);
  }
  const decisao: Decisao = bloqueios.length > 0 ? 'nao_liberar' : condicoes.length > 0 ? 'liberar_com_condicoes' : 'liberar';
  return { sistema, decisao, bloqueios, condicoes, semEvidencia, resumo };
}

export function paraMarkdown(p: Parecer): string {
  const rotulo: Record<Decisao, string> = { liberar: 'LIBERAR', liberar_com_condicoes: 'LIBERAR COM CONDIÇÕES', nao_liberar: 'NÃO LIBERAR' };
  const l: string[] = [`# Parecer: ${p.sistema}`, '', `**Decisão recomendada:** ${rotulo[p.decisao]}`, '',
    `Verificações: ${p.resumo.aprovado} aprovadas, ${p.resumo.reprovado} reprovadas, ${p.resumo.sem_evidencia} sem evidência.`, ''];
  if (p.bloqueios.length) l.push('## Bloqueios', ...p.bloqueios.map(x => `- ${x}`), '');
  if (p.condicoes.length) l.push('## Condições', ...p.condicoes.map(x => `- ${x}`), '');
  if (p.semEvidencia.length) l.push('## Sem evidência', ...p.semEvidencia.map(x => `- ${x}`), '');
  return l.join('\n');
}
