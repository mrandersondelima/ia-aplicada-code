// src/governanca/checklist.ts
export type Origem = 'automatico' | 'manual';
export interface ItemChecklist {
  id: string; texto: string; origem: Origem; obrigatorio: boolean;
  verificar?: (c: Record<string, unknown>) => Promise<{ ok: boolean; evidencia: string }>;   // para itens automáticos
}
export interface RespostaManual { itemId: string; ok: boolean; evidencia: string; por: string; em: string }

export async function executarChecklist(itens: ItemChecklist[], contexto: Record<string, unknown>, manuais: RespostaManual[]) {
  const linhas = [];
  for (const it of itens) {
    if (it.origem === 'automatico') {
      if (!it.verificar) throw new Error(`Item automático sem verificação: ${it.id}`);
      let r; try { r = await it.verificar(contexto); } catch (e) { r = { ok: false, evidencia: `Erro: ${(e as Error).message}` }; }
      linhas.push({ id: it.id, texto: it.texto, obrigatorio: it.obrigatorio, ok: r.ok, evidencia: r.evidencia, por: 'sistema' });
    } else {
      const m = manuais.find(x => x.itemId === it.id);
      const valido = !!m && m.ok && m.evidencia.trim().length >= 3;               // exige evidência
      linhas.push({ id: it.id, texto: it.texto, obrigatorio: it.obrigatorio, ok: valido, evidencia: m?.evidencia ?? '', por: m?.por ?? '' });
    }
  }
  const pendentesObrigatorios = linhas.filter(l => l.obrigatorio && !l.ok);
  return { linhas, aprovado: pendentesObrigatorios.length === 0, pendentesObrigatorios: pendentesObrigatorios.map(l => l.id) };
}
