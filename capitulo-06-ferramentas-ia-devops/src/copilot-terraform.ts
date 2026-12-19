// src/copilot-terraform.ts
import * as z from 'zod/v4';
import { mkdtemp, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path';
import type { LLM } from './llm.js';

export type Executor = (cmd: string, args: string[], cwd: string) => Promise<{ ok: boolean; saida: string }>;

const Saida = z.object({ arquivos: z.record(z.string().regex(/^[\w./-]+\.(tf|md|json)$/).refine(p => !p.includes('..')), z.string()) });

const SISTEMA = `Você gera módulos Terraform. Regras: terraform >= 1.6, provider aws ~> 5.0; tags owner e env obrigatórias via variável;
segurança por padrão (criptografia, sem acesso público); variáveis tipadas com validation; sem segredos; sem provider{} no módulo.
Responda APENAS JSON: {"arquivos": {"versions.tf": "...", "variables.tf": "...", "main.tf": "...", "outputs.tf": "...", "README.md": "..."}}`;

const ETAPAS: Array<[string, string[]]> = [
  ['fmt', ['fmt', '-check', '-recursive']],
  ['init', ['init', '-backend=false', '-input=false']],
  ['validate', ['validate']]
];

export async function gerarModulo(llm: LLM, exec: Executor, pedido: string, maxVoltas = 3) {
  const dir = await mkdtemp(join(tmpdir(), 'tf-'));
  let feedback = '';
  for (let volta = 1; volta <= maxVoltas; volta++) {
    const r = await llm.chat([
      { role: 'system', content: SISTEMA },
      { role: 'user', content: `Pedido: ${pedido}${feedback ? `\n\nA tentativa anterior falhou. Corrija APENAS isto:\n${feedback}` : ''}` }
    ]);
    const parsed = Saida.safeParse(JSON.parse(r.content.match(/\{[\s\S]*\}/)?.[0] ?? '{}'));
    if (!parsed.success) { feedback = 'Saída não segue o formato JSON pedido.'; continue; }

    for (const [nome, conteudo] of Object.entries(parsed.data.arquivos)) {
      const alvo = join(dir, nome); await mkdir(dirname(alvo), { recursive: true }); await writeFile(alvo, conteudo);
    }
    // etapas determinísticas
    let falhou: string | null = null;
    for (const [nome, args] of ETAPAS) {
      const e = await exec('terraform', args, dir);
      if (!e.ok) { falhou = `etapa ${nome}: ${e.saida.slice(0, 1500)}`; break; }
    }
    // política estática (Checkov) somente se o código já é válido
    if (!falhou) {
      const c = await exec('checkov', ['-d', '.', '--quiet', '--compact'], dir);
      if (!c.ok) falhou = `etapa checkov: ${c.saida.slice(0, 1500)}`;
    }
    if (!falhou) return { ok: true as const, dir, voltas: volta, arquivos: Object.keys(parsed.data.arquivos) };
    feedback = falhou;
  }
  return { ok: false as const, dir, voltas: maxVoltas, ultimoErro: feedback };
}
