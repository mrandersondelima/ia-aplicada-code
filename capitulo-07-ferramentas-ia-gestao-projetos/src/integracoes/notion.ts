// src/integracoes/notion.ts
import { requisitar, type OpcoesHttp } from './http.js';
import type { Quadro, NovaTarefa } from './contrato.js';

export function notion(cfg: { token: string; bancoId: string; versao?: string; props?: { titulo: string; status: string; prazo: string; chave: string } }, http: OpcoesHttp = {}): Quadro {
  const p = cfg.props ?? { titulo: 'Nome', status: 'Status', prazo: 'Prazo', chave: 'Chave' };       // nomes das colunas do SEU banco
  const cab = { Authorization: `Bearer ${cfg.token}`, 'Notion-Version': cfg.versao ?? '2022-06-28', 'Content-Type': 'application/json' };
  return {
    nome: 'notion',
    async criarTarefa(t: NovaTarefa) {
      const properties: Record<string, unknown> = { [p.titulo]: { title: [{ text: { content: t.titulo } }] }, [p.chave]: { rich_text: [{ text: { content: t.chaveIdempotencia } }] } };
      if (t.prazo) properties[p.prazo] = { date: { start: t.prazo } };
      const children = [{ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: (t.descricao + (t.origemUrl ? `\n\nOrigem: ${t.origemUrl}` : '')).slice(0, 1900) } }] } }];   // limite de tamanho por bloco
      const r = await requisitar('https://api.notion.com/v1/pages', { method: 'POST', headers: cab, body: JSON.stringify({ parent: { database_id: cfg.bancoId }, properties, children }) }, http);
      const j = await r.json() as { id: string; url: string };
      return { id: j.id, url: j.url, jaExistia: false };
    },
    async comentar(id, texto) { await requisitar('https://api.notion.com/v1/comments', { method: 'POST', headers: cab, body: JSON.stringify({ parent: { page_id: id }, rich_text: [{ text: { content: texto.slice(0, 1900) } }] }) }, http); },
    async mudarStatus(id, status) { await requisitar(`https://api.notion.com/v1/pages/${id}`, { method: 'PATCH', headers: cab, body: JSON.stringify({ properties: { [p.status]: { status: { name: status } } } }) }, http); }
  };
}
