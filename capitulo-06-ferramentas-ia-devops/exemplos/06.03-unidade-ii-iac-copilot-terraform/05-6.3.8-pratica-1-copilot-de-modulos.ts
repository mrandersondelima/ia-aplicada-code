import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
const sh = promisify(execFile);
export const executorReal: Executor = async (cmd, args, cwd) => {
  try { const { stdout, stderr } = await sh(cmd, args, { cwd, timeout: 120_000, maxBuffer: 10_000_000 }); return { ok: true, saida: stdout + stderr }; }
  catch (e: any) { return { ok: false, saida: (e.stdout ?? '') + (e.stderr ?? e.message) }; }
};
