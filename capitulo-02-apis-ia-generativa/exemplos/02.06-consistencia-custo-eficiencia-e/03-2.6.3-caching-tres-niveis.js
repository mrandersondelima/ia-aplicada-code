import crypto from 'node:crypto';
const cache = new Map();                          // em produção: Redis, com TTL

const chave = args => crypto.createHash('sha256').update(JSON.stringify(args)).digest('hex');

async function gerarComCache(provedor, args) {
  const k = chave({ provedor, ...args });
  if (cache.has(k)) return { ...cache.get(k), doCache: true };
  const r = await gerar(provedor, args);
  cache.set(k, r);
  return r;
}
