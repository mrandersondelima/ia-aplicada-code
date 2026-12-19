// src/rag-runbooks.ts
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

export interface Chunk { id: string; texto: string; caminho: string; titulos: string[]; meta: { servico: string; tipo: 'runbook' | 'postmortem'; revisao?: string; arquivo: string } }

/** Lê Markdown com front matter simples (--- chave: valor ---) e divide por títulos, preservando o caminho. */
export function dividirDocumento(md: string, arquivo: string): Chunk[] {
  let corpo = md; const meta: Record<string, string> = {};
  const fm = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) { for (const l of fm[1].split('\n')) { const [k, ...v] = l.split(':'); if (k) meta[k.trim()] = v.join(':').trim(); } corpo = md.slice(fm[0].length); }

  const chunks: Chunk[] = []; const pilha: string[] = []; let buffer: string[] = [];
  const fechar = () => {
    const texto = buffer.join('\n').trim();
    if (texto.length > 40) chunks.push({
      id: `${arquivo}#${chunks.length}`, texto: `${pilha.join(' > ')}\n\n${texto}`, caminho: pilha.join(' > '), titulos: [...pilha],
      meta: { servico: meta.servico ?? 'geral', tipo: (meta.tipo as any) ?? 'runbook', revisao: meta.revisao, arquivo }
    });
    buffer = [];
  };
  for (const linha of corpo.split('\n')) {
    const h = linha.match(/^(#{1,4})\s+(.*)/);
    if (h) { fechar(); const nivel = h[1].length; pilha.length = nivel - 1; pilha[nivel - 1] = h[2].trim(); }
    else buffer.push(linha);
  }
  fechar();
  return chunks;                                           // se uma seção passar do limite, subdividir por parágrafos sem quebrar listas numeradas
}

export async function carregarPasta(dir: string): Promise<Chunk[]> {
  const out: Chunk[] = [];
  for (const nome of await readdir(dir)) {
    const p = join(dir, nome); const s = await stat(p);
    if (s.isDirectory()) out.push(...await carregarPasta(p));
    else if (nome.endsWith('.md')) out.push(...dividirDocumento(await readFile(p, 'utf8'), p));
  }
  return out;
}
