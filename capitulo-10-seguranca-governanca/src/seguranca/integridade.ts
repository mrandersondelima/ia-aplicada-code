// src/seguranca/integridade.ts
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

export async function sha256Arquivo(caminho: string): Promise<string> {
  return createHash('sha256').update(await readFile(caminho)).digest('hex');
}

/** Confere o artefato contra o hash esperado, registrado no inventário. */
export async function verificarArtefato(caminho: string, hashEsperado: string): Promise<void> {
  const real = await sha256Arquivo(caminho);
  if (real !== hashEsperado.toLowerCase()) throw new Error(`Integridade falhou para ${caminho}: esperado ${hashEsperado.slice(0, 12)}..., obtido ${real.slice(0, 12)}...`);
}
