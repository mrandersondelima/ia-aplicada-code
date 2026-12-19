// src/estado.ts
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { ZodType } from 'zod/v4';

/** Lê e valida; arquivo inexistente devolve o valor padrão. */
export async function ler<T>(caminho: string, esquema: ZodType<T>, padrao: T): Promise<T> {
  try { return esquema.parse(JSON.parse(await readFile(caminho, 'utf8'))); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return padrao; throw e; }
}
/** Escrita atômica: grava em arquivo temporário e renomeia (evita arquivo pela metade se o processo cair). */
export async function gravar<T>(caminho: string, esquema: ZodType<T>, valor: T): Promise<void> {
  const ok = esquema.parse(valor);
  await mkdir(dirname(caminho), { recursive: true });
  const tmp = `${caminho}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(ok, null, 2), 'utf8'); await rename(tmp, caminho);
}
