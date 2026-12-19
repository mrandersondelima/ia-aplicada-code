// src/governanca/politicas.ts
export interface Contexto { [chave: string]: unknown }
export interface Politica {
  id: string; descricao: string; fonte: string;            // fonte: norma, política interna ou contrato (para auditoria)
  severidade: 'bloqueia' | 'avisa';
  aplica?: (c: Contexto) => boolean;                       // quando a política se aplica (padrão: sempre)
  verifica: (c: Contexto) => { ok: boolean; detalhe?: string };
}
export interface Resultado { politica: string; severidade: Politica['severidade']; ok: boolean; naoSeAplica: boolean; detalhe?: string; fonte: string }

export function avaliar(politicas: Politica[], c: Contexto): { resultados: Resultado[]; aprovado: boolean } {
  const resultados = politicas.map(p => {
    if (p.aplica && !p.aplica(c)) return { politica: p.id, severidade: p.severidade, ok: true, naoSeAplica: true, fonte: p.fonte };
    let r; try { r = p.verifica(c); } catch (e) { r = { ok: false, detalhe: `Erro ao verificar: ${(e as Error).message}` }; }   // falha na verificação = reprova (fail-closed)
    return { politica: p.id, severidade: p.severidade, ok: r.ok, naoSeAplica: false, detalhe: r.detalhe, fonte: p.fonte };
  });
  return { resultados, aprovado: resultados.every(x => x.ok || x.severidade === 'avisa') };
}

// Exemplos de políticas para a Loja Mais
const lista = (v: unknown): string[] => Array.isArray(v) ? v.map(String) : [];
export const POLITICAS_GATE: Politica[] = [
  { id: 'P-001', descricao: 'Mudança em produção precisa de pelo menos 2 aprovadores diferentes do autor', fonte: 'Política interna de mudanças v3', severidade: 'bloqueia',
    verifica: c => { const ap = new Set(lista(c.aprovadores)); ap.delete(String(c.autor)); return { ok: ap.size >= 2, detalhe: `${ap.size} aprovador(es) válido(s)` }; } },
  { id: 'P-002', descricao: 'Projetos com dados pessoais exigem avaliação de impacto (RIPD) aprovada', fonte: 'LGPD, art. 38 (autoridade pode solicitar relatório de impacto)', severidade: 'bloqueia',
    aplica: c => c.tratamentoDadosPessoais === true,
    verifica: c => ({ ok: c.ripdStatus === 'aprovado', detalhe: `RIPD: ${String(c.ripdStatus ?? 'inexistente')}` }) },
  { id: 'P-003', descricao: 'Itens priorizados devem ter critérios de aceite', fonte: 'DoR da equipe', severidade: 'avisa',
    verifica: c => { const sem = lista(c.itensSemCriterio); return { ok: sem.length === 0, detalhe: sem.length ? `Sem critério: ${sem.join(', ')}` : undefined }; } },
  { id: 'P-004', descricao: 'Todo risco crítico precisa de dono e mitigação', fonte: 'Política de riscos', severidade: 'bloqueia',
    verifica: c => { const sem = lista(c.riscosCriticosSemDonoOuMitigacao); return { ok: sem.length === 0, detalhe: sem.join(', ') || undefined }; } }
];
