// src/integracoes/asana.ts
import { requisitar, type OpcoesHttp } from './http.js';
import type { Quadro, NovaTarefa } from './contrato.js';

export function asana(cfg: { token: string; projetoGid: string }, http: OpcoesHttp = {}): Quadro {
  const cab = { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json', Accept: 'application/json' };
  const base = 'https://app.asana.com/api/1.0';
  return {
    nome: 'asana',
    async criarTarefa(t: NovaTarefa) {
      const data: Record<string, unknown> = { name: t.titulo, notes: `${t.descricao}${t.origemUrl ? `\n\nOrigem: ${t.origemUrl}` : ''}\n\n[chave: ${t.chaveIdempotencia}]`, projects: [cfg.projetoGid] };
      if (t.responsavel) data.assignee = t.responsavel;
      if (t.prazo) data.due_on = t.prazo;
      const r = await requisitar(`${base}/tasks`, { method: 'POST', headers: cab, body: JSON.stringify({ data }) }, http);
      const j = await r.json() as { data: { gid: string; permalink_url: string } };
      return { id: j.data.gid, url: j.data.permalink_url, jaExistia: false };
    },
    async comentar(id, texto) { await requisitar(`${base}/tasks/${id}/stories`, { method: 'POST', headers: cab, body: JSON.stringify({ data: { text: texto } }) }, http); },
    async mudarStatus(id, status) {
      if (status.toLowerCase() === 'concluído' || status.toLowerCase() === 'concluido') await requisitar(`${base}/tasks/${id}`, { method: 'PUT', headers: cab, body: JSON.stringify({ data: { completed: true } }) }, http);
      else throw new Error('Asana: use seções/campos personalizados para outros status (não implementado neste exemplo)');
    }
  };
}
