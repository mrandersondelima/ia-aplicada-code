// src/dados/manifesto.ts
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { writeFile } from 'node:fs/promises';

export async function sha256Arquivo(caminho: string): Promise<string> {
  const h = createHash('sha256');
  for await (const parte of createReadStream(caminho)) h.update(parte as Buffer);
  return h.digest('hex');
}

export async function escreverManifesto(destino: string, arquivos: { nome: string; caminho: string; linhas: number }[], parametros: Record<string, unknown>) {
  const itens = await Promise.all(arquivos.map(async a => ({ nome: a.nome, linhas: a.linhas, sha256: await sha256Arquivo(a.caminho) })));
  await writeFile(destino, JSON.stringify({ geradoEm: new Date().toISOString(), parametros, arquivos: itens }, null, 2));
}
