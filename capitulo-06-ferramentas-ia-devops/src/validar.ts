// src/validar.ts  (npm i yaml)
import { parseAllDocuments } from 'yaml';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
const sh = promisify(execFile);

export interface Resultado { ok: boolean; etapa: string; detalhe: string }
const PROIBIDO = [/privileged:\s*true/, /hostNetwork:\s*true/, /hostPID:\s*true/, /:latest\b/, /runAsUser:\s*0\b/];

export async function validarManifesto(yamlTexto: string): Promise<Resultado[]> {
  const r: Resultado[] = [];
  // 1) sintaxe
  const docs = parseAllDocuments(yamlTexto);
  const erros = docs.flatMap(d => d.errors.map(e => e.message));
  if (erros.length) return [{ ok: false, etapa: 'sintaxe', detalhe: erros.join('; ') }];
  r.push({ ok: true, etapa: 'sintaxe', detalhe: `${docs.length} documento(s)` });

  // 2) regras locais (rápidas e determinísticas)
  const violacoes = PROIBIDO.filter(rx => rx.test(yamlTexto)).map(rx => rx.source);
  r.push({ ok: violacoes.length === 0, etapa: 'regras-locais', detalhe: violacoes.length ? `padrões proibidos: ${violacoes.join(', ')}` : 'ok' });
  if (violacoes.length) return r;

  // 3) validação no servidor da API, sem aplicar nada
  const dir = await mkdtemp(join(tmpdir(), 'm-')); const arq = join(dir, 'm.yaml'); await writeFile(arq, yamlTexto);
  try {
    const { stdout } = await sh('kubectl', ['apply', '--dry-run=server', '-f', arq], { timeout: 30_000 });
    r.push({ ok: true, etapa: 'dry-run-server', detalhe: stdout.trim() });
  } catch (e: any) { r.push({ ok: false, etapa: 'dry-run-server', detalhe: String(e.stderr ?? e.message).slice(0, 800) }); }
  return r;
}
