// src/operacao/fallback.ts
import type { ModeloChat } from '../lora/cliente-local.js';

export interface MetricasFallback { total: number; primarioOk: number; fallbackUsado: number; falhasTotais: number }

/** Tenta o modelo primário; se der erro ou a saída não passar na validação, tenta o secundário. Se ambos falharem, lança erro. */
export function comFallback(primario: ModeloChat, secundario: ModeloChat, valida: (saida: string) => boolean): ModeloChat & { metricas(): MetricasFallback } {
  const m: MetricasFallback = { total: 0, primarioOk: 0, fallbackUsado: 0, falhasTotais: 0 };
  return {
    nome: `${primario.nome}>${secundario.nome}`,
    metricas: () => ({ ...m }),
    async chat(msgs) {
      m.total++;
      try {
        const r = await primario.chat(msgs);
        if (valida(r.conteudo)) { m.primarioOk++; return r; }
      } catch { /* cai no secundário */ }
      m.fallbackUsado++;
      try {
        const r = await secundario.chat(msgs);
        if (valida(r.conteudo)) return r;
      } catch { /* ambos falharam */ }
      m.falhasTotais++;
      throw new Error('Primário e secundário falharam ou devolveram saída inválida');
    }
  };
}

export const jsonDeExtracaoValido = (saida: string): boolean => {
  try {
    const o = JSON.parse(saida.trim()) as Record<string, unknown>;
    return ['tipo', 'pedido', 'urgencia'].every(k => typeof o[k] === 'string');
  } catch { return false; }
};
