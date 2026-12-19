// src/retentativas.ts
export async function comRetentativas<T>(
  f: () => Promise<T>,
  { max = 4, baseMs = 100, ehTransitorio = (_: unknown): boolean => true,
    dormir = (ms: number) => new Promise<void>(r => setTimeout(r, ms)) } = {}
): Promise<T> {
  let ultimo: unknown;
  for (let t = 0; t < max; t++) {
    try {
      return await f();
    } catch (e) {
      ultimo = e;
      if (!ehTransitorio(e) || t === max - 1) break; // não espera depois da última
      await dormir(baseMs * 2 ** t);
    }
  }
  throw ultimo;
}
