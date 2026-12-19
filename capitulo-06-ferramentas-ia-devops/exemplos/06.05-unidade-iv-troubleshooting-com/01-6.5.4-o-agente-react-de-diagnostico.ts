// logs com limites e mascaramento
const SEGREDO = /(password|senha|token|secret|authorization|api[_-]?key)\s*[=:]\s*\S+/gi;
export async function logsSeguros(ns: string, pod: string, container: string, anterior = false, linhas = 200) {
  if (!/^[a-z0-9.-]{1,253}$/.test(pod) || !/^[a-z0-9-]{1,63}$/.test(ns) || !/^[a-z0-9-]{1,63}$/.test(container)) throw new Error('Argumento inválido');
  const n = Math.min(Math.max(1, Math.floor(linhas)), 200);
  const args = ['-n', ns, 'logs', pod, '-c', container, `--tail=${n}`, ...(anterior ? ['--previous'] : [])];
  const { stdout } = await sh('kubectl', args, { timeout: 15_000, maxBuffer: 2_000_000 });
  return stdout.replace(SEGREDO, '$1=[REDACTED]');
}
