// src/evidencias.ts
export interface Controle { id: string; descricao: string; padrao: string[]; verificar(): Promise<{ ok: boolean; detalhe: string; dados?: unknown }> }

export async function coletarEvidencias(controles: Controle[]) {
  const quando = new Date().toISOString();
  const itens = [];
  for (const c of controles) {
    try { const r = await c.verificar(); itens.push({ controle: c.id, padrao: c.padrao, descricao: c.descricao, ...r, quando }); }
    catch (e) { itens.push({ controle: c.id, padrao: c.padrao, descricao: c.descricao, ok: false, detalhe: `Falha ao verificar: ${(e as Error).message}`, quando }); }
  }
  return itens;                                    // armazenar em local imutável e versionado
}

// exemplo de controle: toda mudança na main nos últimos 30 dias entrou via PR aprovado
export const controlePR = (listarMerges: () => Promise<{ sha: string; viaPR: boolean; aprovacoes: number }[]>): Controle => ({
  id: 'CHG-01', descricao: 'Mudanças na branch principal passam por PR com ao menos 1 aprovação', padrao: ['SOC2 CC8.1', 'ISO27001 A.8.32'],
  async verificar() {
    const m = await listarMerges(); const ruins = m.filter(x => !x.viaPR || x.aprovacoes < 1);
    return { ok: ruins.length === 0, detalhe: `${m.length} merges, ${ruins.length} sem PR aprovado`, dados: ruins.map(r => r.sha) };
  }
});
