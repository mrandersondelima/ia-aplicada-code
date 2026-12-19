// packages/core/src/rag/provedor-http.ts
import type { Embedder, ModeloDeLinguagem } from './tipos.js';

export interface ConfigProvedor { baseUrl: string; apiKey: string; modelo: string }

async function postar(cfg: ConfigProvedor, caminho: string, corpo: unknown): Promise<any> {
  const r = await fetch(`${cfg.baseUrl}${caminho}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.apiKey}` },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(30_000)
  });
  if (!r.ok) throw new Error(`Provedor respondeu ${r.status}`); // não inclua o corpo: pode ecoar dados
  return r.json();
}

export class ModeloCompativel implements ModeloDeLinguagem {
  constructor(private cfg: ConfigProvedor) {}
  async gerar(p: { sistema: string; usuario: string }) {
    const j = await postar(this.cfg, '/chat/completions', {
      model: this.cfg.modelo, temperature: 0,
      messages: [{ role: 'system', content: p.sistema }, { role: 'user', content: p.usuario }]
    });
    return {
      texto: String(j.choices?.[0]?.message?.content ?? ''),
      uso: { tokensEntrada: Number(j.usage?.prompt_tokens ?? 0), tokensSaida: Number(j.usage?.completion_tokens ?? 0) }
    };
  }
}

export class EmbeddingCompativel implements Embedder {
  constructor(private cfg: ConfigProvedor, readonly dimensao: number) {}
  async embed(textos: string[]): Promise<number[][]> {
    const j = await postar(this.cfg, '/embeddings', { model: this.cfg.modelo, input: textos });
    const vetores = (j.data as { embedding: number[] }[]).map(d => d.embedding);
    return vetores.map(v => { const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)); return n === 0 ? v : v.map(x => x / n); });
  }
}
