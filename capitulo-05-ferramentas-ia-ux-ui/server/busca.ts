// server/busca.ts
export interface Embedder { embed(textos: string[]): Promise<number[][]> }
const cos = (a: number[], b: number[]) => { let d = 0, na = 0, nb = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; } return d / (Math.sqrt(na) * Math.sqrt(nb) || 1); };

export class IndiceSemantico<T extends { id: string; texto: string }> {
  private vetores = new Map<string, number[]>();
  constructor(private itens: T[], private emb: Embedder) {}
  async construir() { const v = await this.emb.embed(this.itens.map(i => i.texto)); this.itens.forEach((it, k) => this.vetores.set(it.id, v[k])); }
  async buscar(consulta: string, k = 5, minimo = 0.3, filtro: (i: T) => boolean = () => true) {
    const [q] = await this.emb.embed([consulta]);
    return this.itens.filter(filtro)
      .map(i => ({ item: i, score: cos(q, this.vetores.get(i.id)!) }))
      .filter(r => r.score >= minimo).sort((a, b) => b.score - a.score).slice(0, k);
  }
}
