// src/avaliacao.ts (esqueleto)
export interface Caso { nome: string; objetivo: string; esperado: RegExp[]; falhaInjetada?: 'cambio-500' | 'produto-inexistente'; }

export async function avaliar(rodar: (c: Caso) => Promise<{ relatorio: string; passos: number; tokens: number; intervencoes: number }>, casos: Caso[]) {
  const linhas: Array<{ caso: string; acertou: boolean; autonomo: boolean; passos?: number; tokens?: number; erro?: string; ms: number }> = [];
  for (const c of casos) {
    const t0 = Date.now();
    try {
      const r = await rodar(c);
      const acertou = c.esperado.every(re => re.test(r.relatorio));
      linhas.push({ caso: c.nome, acertou, autonomo: r.intervencoes === 0, passos: r.passos, tokens: r.tokens, ms: Date.now() - t0 });
    } catch (e) {
      linhas.push({ caso: c.nome, acertou: false, autonomo: false, erro: (e as Error).message, ms: Date.now() - t0 });
    }
  }
  const pct = (f: (l: any) => boolean) => Math.round(100 * linhas.filter(f).length / linhas.length);
  return { eficacia: pct(l => l.acertou), autonomia: pct(l => l.autonomo), linhas };
}
