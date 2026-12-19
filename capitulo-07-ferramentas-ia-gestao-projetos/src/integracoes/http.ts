// src/integracoes/http.ts
export interface OpcoesHttp { tentativas?: number; esperaBaseMs?: number; timeoutMs?: number; fetchImpl?: typeof fetch; dormir?: (ms: number) => Promise<void> }

export class ErroHttp extends Error { constructor(public status: number, public corpo: string, msg: string) { super(msg); } }

export async function requisitar(url: string, init: RequestInit, o: OpcoesHttp = {}): Promise<Response> {
  const { tentativas = 4, esperaBaseMs = 500, timeoutMs = 15_000, fetchImpl = fetch, dormir = (ms: number) => new Promise(r => setTimeout(r, ms)) } = o;
  let ultimo: unknown;
  for (let i = 0; i < tentativas; i++) {
    try {
      const r = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (r.status === 429 || r.status >= 500) {
        const ra = Number(r.headers.get('retry-after'));
        const espera = Number.isFinite(ra) && ra > 0 ? ra * 1000 : esperaBaseMs * 2 ** i * (0.5 + Math.random() / 2);   // espera exponencial com jitter
        ultimo = new ErroHttp(r.status, await r.text().catch(() => ''), `HTTP ${r.status}`);
        if (i < tentativas - 1) { await dormir(espera); continue; }
        throw ultimo;
      }
      if (!r.ok) throw new ErroHttp(r.status, await r.text().catch(() => ''), `HTTP ${r.status} em ${new URL(url).pathname}`);   // 4xx não tenta de novo
      return r;
    } catch (e) {
      if (e instanceof ErroHttp && e.status < 500 && e.status !== 429) throw e;
      ultimo = e;
      if (i < tentativas - 1) await dormir(esperaBaseMs * 2 ** i);
    }
  }
  throw ultimo;
}
