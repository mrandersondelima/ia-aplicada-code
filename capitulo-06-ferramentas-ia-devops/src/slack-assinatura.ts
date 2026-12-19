// src/slack-assinatura.ts
import { createHmac, timingSafeEqual } from 'node:crypto';

export function assinaturaValida(segredo: string, corpoBruto: string, timestamp: string, assinatura: string, agora = Date.now()): boolean {
  const t = Number(timestamp);
  if (!Number.isFinite(t) || Math.abs(agora / 1000 - t) > 60 * 5) return false;       // janela de 5 minutos
  const esperado = 'v0=' + createHmac('sha256', segredo).update(`v0:${timestamp}:${corpoBruto}`).digest('hex');
  const a = Buffer.from(esperado), b = Buffer.from(assinatura);
  return a.length === b.length && timingSafeEqual(a, b);                              // comparação em tempo constante
}
