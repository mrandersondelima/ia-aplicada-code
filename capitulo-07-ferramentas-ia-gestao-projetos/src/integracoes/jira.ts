// src/integracoes/jira.ts
import { requisitar, type OpcoesHttp } from './http.js';
import type { Quadro, NovaTarefa } from './contrato.js';

const adf = (texto: string) => ({ type: 'doc', version: 1, content: texto.split(/\n{2,}/).map(p => ({ type: 'paragraph', content: [{ type: 'text', text: p }] })) });

export function jira(cfg: { base: string; email: string; token: string; projeto: string; tipo?: string }, http: OpcoesHttp = {}): Quadro {
  const auth = 'Basic ' + Buffer.from(`${cfg.email}:${cfg.token}`).toString('base64');
  const cab = { Authorization: auth, 'Content-Type': 'application/json', Accept: 'application/json' };
  return {
    nome: 'jira',
    async criarTarefa(t: NovaTarefa) {
      const fields: Record<string, unknown> = { project: { key: cfg.projeto }, issuetype: { name: cfg.tipo ?? 'Task' }, summary: t.titulo.slice(0, 250), description: adf(t.descricao + (t.origemUrl ? `\n\nOrigem: ${t.origemUrl}` : '')), labels: [...(t.rotulos ?? []), 'idem-' + t.chaveIdempotencia.replace(/[^A-Za-z0-9_-]/g, '_')] };
      if (t.responsavel) fields.assignee = { accountId: t.responsavel };
      if (t.prazo) fields.duedate = t.prazo;
      const r = await requisitar(`${cfg.base}/rest/api/3/issue`, { method: 'POST', headers: cab, body: JSON.stringify({ fields }) }, http);
      const j = await r.json() as { key: string };
      return { id: j.key, url: `${cfg.base}/browse/${j.key}`, jaExistia: false };
    },
    async comentar(id, texto) { await requisitar(`${cfg.base}/rest/api/3/issue/${id}/comment`, { method: 'POST', headers: cab, body: JSON.stringify({ body: adf(texto) }) }, http); },
    async mudarStatus(id, status) {
      const r = await requisitar(`${cfg.base}/rest/api/3/issue/${id}/transitions`, { headers: cab }, http);
      const { transitions } = await r.json() as { transitions: { id: string; name: string; to: { name: string } }[] };
      const alvo = transitions.find(x => x.to.name.toLowerCase() === status.toLowerCase() || x.name.toLowerCase() === status.toLowerCase());
      if (!alvo) throw new Error(`Transição para "${status}" indisponível. Disponíveis: ${transitions.map(x => x.to.name).join(', ')}`);
      await requisitar(`${cfg.base}/rest/api/3/issue/${id}/transitions`, { method: 'POST', headers: cab, body: JSON.stringify({ transition: { id: alvo.id } }) }, http);
    }
  };
}
