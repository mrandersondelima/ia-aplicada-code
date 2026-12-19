// src/memoria.ts
import { writeFile, readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { Embedder, cosseno } from './embeddings.js';

export interface Fato { id: string; texto: string; usuario: string; criadoEm: string; vetor: number[]; }

export class MemoriaLonga {
  private fatos: Fato[] = [];
  constructor(private emb: Embedder, private arquivo?: string) {}

  async carregar() {
    if (!this.arquivo) return;
    try { this.fatos = JSON.parse(await readFile(this.arquivo, 'utf8')); } catch { /* arquivo ainda não existe */ }
  }
  private async salvar() { if (this.arquivo) await writeFile(this.arquivo, JSON.stringify(this.fatos)); }

  async lembrar(usuario: string, texto: string): Promise<Fato> {
    const [vetor] = await this.emb.embed([texto]);
    const f: Fato = { id: randomUUID(), texto, usuario, criadoEm: new Date().toISOString(), vetor };
    this.fatos.push(f); await this.salvar();
    return f;
  }

  async buscar(usuario: string, consulta: string, k = 3, minimo = 0.2): Promise<Fato[]> {
    const [q] = await this.emb.embed([consulta]);
    return this.fatos
      .filter(f => f.usuario === usuario)                       // isolamento por usuário
      .map(f => ({ f, s: cosseno(q, f.vetor) }))
      .filter(x => x.s >= minimo)
      .sort((a, b) => b.s - a.s).slice(0, k).map(x => x.f);
  }

  async esquecer(usuario: string, id: string) {                  // direito de apagar (LGPD)
    this.fatos = this.fatos.filter(f => !(f.id === id && f.usuario === usuario)); await this.salvar();
  }
}
