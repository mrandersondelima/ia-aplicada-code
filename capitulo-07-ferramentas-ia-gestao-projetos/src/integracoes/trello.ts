// src/integracoes/trello.ts
import { requisitar, type OpcoesHttp } from './http.js';
import type { Quadro, NovaTarefa } from './contrato.js';

export function trello(cfg: { key: string; token: string; listaInicial: string; listasPorStatus: Record<string, string> }, http: OpcoesHttp = {}): Quadro {
  const q = (extra: Record<string, string>) => new URLSearchParams({ key: cfg.key, token: cfg.token, ...extra }).toString();
  return {
    nome: 'trello',
    async criarTarefa(t: NovaTarefa) {
      const desc = `${t.descricao}${t.origemUrl ? `\n\nOrigem: ${t.origemUrl}` : ''}\n\n[chave: ${t.chaveIdempotencia}]`;
      const params: Record<string, string> = { idList: cfg.listaInicial, name: t.titulo, desc };
      if (t.prazo) params.due = new Date(t.prazo + 'T12:00:00Z').toISOString();
      if (t.responsavel) params.idMembers = t.responsavel;
      const r = await requisitar(`https://api.trello.com/1/cards?${q(params)}`, { method: 'POST' }, http);
      const j = await r.json() as { id: string; shortUrl: string };
      return { id: j.id, url: j.shortUrl, jaExistia: false };
    },
    async comentar(id, texto) { await requisitar(`https://api.trello.com/1/cards/${id}/actions/comments?${q({ text: texto })}`, { method: 'POST' }, http); },
    async mudarStatus(id, status) {
      const lista = cfg.listasPorStatus[status]; if (!lista) throw new Error(`Status desconhecido: ${status}`);
      await requisitar(`https://api.trello.com/1/cards/${id}?${q({ idList: lista })}`, { method: 'PUT' }, http);
    }
  };
}
