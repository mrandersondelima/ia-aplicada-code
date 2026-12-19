// packages/core/src/rag/armazem-arquivo.ts
import { readFile, writeFile } from 'node:fs/promises';
import { ArmazemEmMemoria } from './armazem-memoria.js';

export class ArmazemEmArquivo extends ArmazemEmMemoria {
  constructor(private caminho: string) { super(); }
  async carregar(): Promise<void> {
    try {
      const j = JSON.parse(await readFile(this.caminho, 'utf8'));
      this.docs = new Map(j.docs); this.trechos = j.trechos;
    } catch (e) { if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e; }
  }
  async salvar(): Promise<void> {
    await writeFile(this.caminho, JSON.stringify({ docs: [...this.docs], trechos: this.trechos }));
  }
}
