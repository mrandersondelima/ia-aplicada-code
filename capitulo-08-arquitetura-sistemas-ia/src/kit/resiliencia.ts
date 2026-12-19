// src/kit/resiliencia.ts
export async function comTimeout<T>(f: (sinal: AbortSignal) => Promise<T>, ms: number): Promise<T> {
  const ac = new AbortController(); let timer: ReturnType<typeof setTimeout>;
  const limite = new Promise<never>((_, rej) => { timer = setTimeout(() => { ac.abort(); rej(new Error(`timeout após ${ms} ms`)); }, ms); });
  try { return await Promise.race([f(ac.signal), limite]); } finally { clearTimeout(timer!); }
}

export async function comRetry<T>(f: () => Promise<T>, o: { tentativas?: number; baseMs?: number; deveTentar?: (e: unknown) => boolean; dormir?: (ms: number) => Promise<void>; aleatorio?: () => number } = {}): Promise<T> {
  const { tentativas = 3, baseMs = 200, deveTentar = () => true, dormir = ms => new Promise(r => setTimeout(r, ms)), aleatorio = Math.random } = o;
  let ultimo: unknown;
  for (let i = 0; i < tentativas; i++) {
    try { return await f(); } catch (e) {
      ultimo = e; if (!deveTentar(e) || i === tentativas - 1) throw e;
      await dormir(baseMs * 2 ** i * (0.5 + aleatorio() / 2));          // espera exponencial com jitter
    }
  }
  throw ultimo;
}

export class Disjuntor {
  private falhas = 0; private abertoAte = 0; private estado: 'fechado' | 'aberto' | 'meio-aberto' = 'fechado';
  constructor(private limiteFalhas = 5, private esperaMs = 10_000, private agora: () => number = Date.now) {}
  get situacao() { return this.estado; }
  async chamar<T>(f: () => Promise<T>): Promise<T> {
    if (this.estado === 'aberto') { if (this.agora() < this.abertoAte) throw new Error('disjuntor aberto'); this.estado = 'meio-aberto'; }
    try { const r = await f(); this.falhas = 0; this.estado = 'fechado'; return r; }
    catch (e) { this.falhas++; if (this.estado === 'meio-aberto' || this.falhas >= this.limiteFalhas) { this.estado = 'aberto'; this.abertoAte = this.agora() + this.esperaMs; } throw e; }
  }
}

/** Executa tarefas com no máximo N em paralelo, preservando a ordem dos resultados. */
export async function emLote<T, R>(itens: T[], concorrencia: number, f: (x: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(itens.length); let proximo = 0;
  const worker = async () => { while (true) { const i = proximo++; if (i >= itens.length) return; out[i] = await f(itens[i], i); } };
  await Promise.all(Array.from({ length: Math.min(concorrencia, itens.length) }, worker));
  return out;
}
