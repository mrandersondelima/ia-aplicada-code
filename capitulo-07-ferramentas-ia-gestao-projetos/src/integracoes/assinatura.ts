// src/integracoes/assinatura.ts
import { createHmac, timingSafeEqual } from 'node:crypto';

export function verificarAssinaturaSlack(segredo: string, corpoBruto: string, assinatura: string | undefined, timestamp: string | undefined, agoraSeg = Math.floor(Date.now() / 1000), toleranciaSeg = 300): boolean {
  if (!assinatura || !timestamp) return false;
  const ts = Number(timestamp); if (!Number.isFinite(ts) || Math.abs(agoraSeg - ts) > toleranciaSeg) return false;       // antigo ou futuro demais
  const esperado = 'v0=' + createHmac('sha256', segredo).update(`v0:${timestamp}:${corpoBruto}`).digest('hex');
  const a = Buffer.from(esperado), b = Buffer.from(assinatura);
  return a.length === b.length && timingSafeEqual(a, b);
}
