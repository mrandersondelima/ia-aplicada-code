// ferramentas de LEITURA: seguras para um agente autônomo
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const sh = promisify(execFile);

const PODE_LER = new Set(['pods', 'deployments', 'services', 'events', 'nodes', 'hpa']);

export async function kubectlGet(recurso: string, ns: string) {
  if (!PODE_LER.has(recurso)) throw new Error(`Recurso não permitido: ${recurso}`);
  if (!/^[a-z0-9-]{1,63}$/.test(ns)) throw new Error('Namespace inválido');
  const { stdout } = await sh('kubectl', ['-n', ns, 'get', recurso, '-o', 'json'], { timeout: 15_000, maxBuffer: 5_000_000 });
  return stdout;                      // sem shell: argumentos em array evitam injeção de comando
}
