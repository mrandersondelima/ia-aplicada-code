const esperar = ms => new Promise(r => setTimeout(r, ms));

function erroTemporario(e) {
  const s = e.status ?? e.response?.status;
  return s === 429 || (s >= 500 && s < 600) || ['ETIMEDOUT', 'ECONNRESET', 'ECONNABORTED'].includes(e.code)
      || e.name === 'AbortError';
}

export async function comRetry(fn, { tentativas = 4, base = 500, max = 15000 } = {}) {
  let ultimo;
  for (let i = 0; i < tentativas; i++) {
    try { return await fn(i); }
    catch (e) {
      ultimo = e;
      if (!erroTemporario(e) || i === tentativas - 1) throw e;
      const espera = Math.min(max, base * 2 ** i) * (0.5 + Math.random() / 2);   // jitter evita rebanho
      await esperar(espera);
    }
  }
  throw ultimo;
}

// com timeout por tentativa
const r = await comRetry(i => openai.chat.completions.create(
  { model: M, messages },
  { signal: AbortSignal.timeout(30_000) }));
