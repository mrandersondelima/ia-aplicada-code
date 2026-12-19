// src/dados/jsonl.ts
import { createReadStream, createWriteStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { once } from 'node:events';

export type LinhaJSONL<T> = { linha: number; valor: T } | { linha: number; erro: string };

export async function* lerJSONL<T = unknown>(caminho: string): AsyncGenerator<LinhaJSONL<T>> {
  const rl = createInterface({ input: createReadStream(caminho, { encoding: 'utf8' }), crlfDelay: Infinity });
  let n = 0;
  for await (const texto of rl) {
    n++;
    if (!texto.trim()) continue;                                  // ignora linhas em branco
    try { yield { linha: n, valor: JSON.parse(texto) as T }; }
    catch (e) { yield { linha: n, erro: e instanceof Error ? e.message : 'JSON inválido' }; }
  }
}

export async function escreverJSONL(caminho: string, itens: Iterable<unknown> | AsyncIterable<unknown>): Promise<number> {
  const saida = createWriteStream(caminho, { encoding: 'utf8' });
  let n = 0;
  for await (const item of itens as AsyncIterable<unknown>) {
    if (!saida.write(JSON.stringify(item) + '\n')) await once(saida, 'drain');   // respeita a pressão de escrita
    n++;
  }
  saida.end(); await once(saida, 'finish');
  return n;
}
