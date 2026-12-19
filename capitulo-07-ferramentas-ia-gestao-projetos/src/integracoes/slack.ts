// src/integracoes/slack.ts
import { requisitar, type OpcoesHttp } from './http.js';
import type { Mensageiro } from './contrato.js';

export function slack(cfg: { token: string }, http: OpcoesHttp = {}): Mensageiro {
  return {
    async enviar(canal, texto) {
      const r = await requisitar('https://slack.com/api/chat.postMessage', { method: 'POST', headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ channel: canal, text: texto }) }, http);
      const j = await r.json() as { ok: boolean; error?: string };
      if (!j.ok) throw new Error(`Slack recusou: ${j.error ?? 'erro desconhecido'}`);
    }
  };
}
