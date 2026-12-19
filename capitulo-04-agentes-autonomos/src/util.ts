// src/util.ts
export async function comRetry<T>(fn: () => Promise<T>, tentativas = 3, baseMs = 500): Promise<T> {
  let ultimo: unknown;
  for (let i = 0; i < tentativas; i++) {
    try { return await fn(); }
    catch (e) { ultimo = e; await new Promise(r => setTimeout(r, baseMs * 2 ** i)); }
  }
  throw ultimo;
}
