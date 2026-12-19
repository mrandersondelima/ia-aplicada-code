// src/otimizacao/streaming.ts
import http from 'node:http';
import type { Msg } from '../kit/llm.js';

export interface LLMStream { nome: string; chatStream(msgs: Msg[], o?: { sinal?: AbortSignal }): AsyncIterable<string> }

const dormirPadrao = (ms: number, sinal?: AbortSignal) => new Promise<void>((res, rej) => {
  const t = setTimeout(res, ms);
  sinal?.addEventListener('abort', () => { clearTimeout(t); rej(new Error('cancelado')); }, { once: true });
});

/** Modelo de teste: emite o texto em pedaços, com atrasos configuráveis e falha opcional no meio. */
export function streamFalso(texto: string, o: { atrasoPrimeiroMs?: number; atrasoPorPedacoMs?: number; tamanhoPedaco?: number; falharApos?: number; dormir?: (ms: number, sinal?: AbortSignal) => Promise<void> } = {}): LLMStream {
  const dormir = o.dormir ?? dormirPadrao;
  return { nome: 'stream-falso', async *chatStream(_msgs, op = {}) {
    await dormir(o.atrasoPrimeiroMs ?? 300, op.sinal);
    const tam = o.tamanhoPedaco ?? 12; let n = 0;
    for (let i = 0; i < texto.length; i += tam) {
      if (op.sinal?.aborted) throw new Error('cancelado');
      if (o.falharApos !== undefined && n >= o.falharApos) throw new Error('conexão interrompida');
      yield texto.slice(i, i + tam); n++;
      await dormir(o.atrasoPorPedacoMs ?? 20, op.sinal);
    }
  } };
}

/** Mede TTFT e tempo total de qualquer fluxo. */
export async function medirStream(fluxo: AsyncIterable<string>, agora: () => number = () => performance.now()) {
  const t0 = agora(); let ttftMs: number | null = null, texto = '';
  for await (const p of fluxo) { if (ttftMs === null) ttftMs = agora() - t0; texto += p; }
  return { texto, ttftMs, totalMs: agora() - t0 };
}

/** Servidor SSE: GET /chat?q=... envia a resposta em eventos; cancela o modelo se o cliente sair. */
export function criarServidor(llm: LLMStream) {
  return http.createServer(async (req, res) => {
    if (req.method !== 'GET' || !req.url?.startsWith('/chat')) { res.writeHead(404).end(); return; }
    const pergunta = new URL(req.url, 'http://localhost').searchParams.get('q') ?? '';
    const ac = new AbortController(); res.on('close', () => ac.abort());                    // cliente saiu: para de gerar (e de pagar)
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    try {
      for await (const pedaco of llm.chatStream([{ role: 'user', content: pergunta }], { sinal: ac.signal })) {
        if (!res.write(`data: ${JSON.stringify({ t: pedaco })}\n\n`)) await new Promise(r => res.once('drain', r));    // contrapressão
      }
      res.write('event: fim\ndata: {}\n\n');
    } catch {
      if (!ac.signal.aborted) res.write(`event: erro\ndata: ${JSON.stringify({ mensagem: 'Falha ao gerar a resposta' })}\n\n`);
    } finally { res.end(); }
  });
}
