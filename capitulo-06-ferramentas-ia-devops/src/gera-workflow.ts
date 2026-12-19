// src/gera-workflow.ts
import { readdir, readFile } from 'node:fs/promises';
import YAML from 'yaml';                            // npm i yaml

export async function inspecionarRepo(raiz: string) {
  const arq = new Set(await readdir(raiz));
  const pkg = arq.has('package.json') ? JSON.parse(await readFile(`${raiz}/package.json`, 'utf8')) : null;
  return {
    linguagem: pkg ? 'node' : arq.has('pyproject.toml') || arq.has('requirements.txt') ? 'python' : arq.has('go.mod') ? 'go' : 'desconhecida',
    gerenciador: arq.has('pnpm-lock.yaml') ? 'pnpm' : arq.has('yarn.lock') ? 'yarn' : arq.has('package-lock.json') ? 'npm' : null,
    scripts: pkg ? Object.keys(pkg.scripts ?? {}) : [],
    temDockerfile: arq.has('Dockerfile')
  };
}

export function validarWorkflow(yaml: string): string[] {
  const erros: string[] = [];
  let doc: any;
  try { doc = YAML.parse(yaml); } catch (e) { return [`YAML inválido: ${(e as Error).message}`]; }
  if (!doc?.jobs || typeof doc.jobs !== 'object') erros.push('Sem jobs');
  if (!doc?.permissions) erros.push('Defina `permissions` no topo (menor privilégio)');
  for (const [nome, job] of Object.entries<any>(doc?.jobs ?? {})) {
    if (!job['runs-on'] && !job.uses) erros.push(`Job ${nome} sem runs-on`);
    for (const st of job.steps ?? []) {
      if (typeof st.uses === 'string' && /@(main|master|latest)$/.test(st.uses)) erros.push(`Action não fixada: ${st.uses}`);
      if (typeof st.run === 'string' && /\$\{\{\s*github\.event\.(issue|pull_request|comment|head_commit)\.[^}]*(title|body|message|ref)/.test(st.run)) erros.push('Possível injeção de script: entrada do evento usada direto em run');
      if (typeof st.run === 'string' && /secrets\.[A-Z_]+/.test(st.run) && /echo|cat\s+/.test(st.run)) erros.push('Segredo possivelmente exposto em log');
    }
    for (const dep of [].concat(job.needs ?? [])) if (!doc.jobs[dep]) erros.push(`Job ${nome} depende de ${dep}, que não existe`);
  }
  return erros;
}
