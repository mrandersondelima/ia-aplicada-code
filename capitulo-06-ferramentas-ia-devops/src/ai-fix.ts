// src/ai-fix.ts: ciclo propor → aplicar em branch temporária → revalidar → abrir PR
import type { LLM } from './llm.js';
import type { Achado } from './achados.js';

export async function tentarCorrigir(llm: LLM, a: Achado, arquivo: { caminho: string; conteudo: string }, rep: {
  aplicar(caminho: string, novo: string): Promise<void>; rodar(cmd: string[]): Promise<{ ok: boolean; saida: string }>; reverter(): Promise<void>; abrirPR(t: string, corpo: string): Promise<string>;
}) {
  const r = await llm.chat([
    { role: 'system', content: 'Você corrige UMA vulnerabilidade com a menor mudança possível. Devolva o arquivo COMPLETO corrigido dentro de um bloco ```, e depois uma frase explicando a mudança. Não altere nada não relacionado.' },
    { role: 'user', content: `Achado: ${a.id} — ${a.titulo}\nLocal: ${a.recurso}\n\nArquivo ${arquivo.caminho}:\n${arquivo.conteudo}` }
  ]);
  const novo = r.content.match(/```[a-z]*\n([\s\S]*?)```/)?.[1];
  if (!novo || novo.length < arquivo.conteudo.length * 0.5) return { ok: false, motivo: 'Proposta vazia ou drasticamente menor (possível truncamento)' };
  await rep.aplicar(arquivo.caminho, novo);
  const teste = await rep.rodar(['npm', 'test']);
  const scan = await rep.rodar(['trivy', 'fs', '--scanners', 'vuln,secret,misconfig', '--format', 'json', '.']);
  const sumiu = scan.ok && !scan.saida.includes(a.id);
  if (!teste.ok || !sumiu) { await rep.reverter(); return { ok: false, motivo: !teste.ok ? 'Testes falharam' : 'Achado persiste' }; }
  const url = await rep.abrirPR(`fix(segurança): ${a.id}`, `${r.content.split('```').pop()?.trim()}\n\nAchado: ${a.id} — ${a.titulo}\nGerado por IA; revisão humana obrigatória.`);
  return { ok: true, pr: url };
}
