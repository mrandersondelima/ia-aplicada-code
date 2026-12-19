// src/agente-deploy.ts
import type { LLM } from './llm.js';

export interface Repo {
  commitEmBranch(branch: string, arquivos: Record<string, string>, mensagem: string): Promise<void>;
  abrirPR(titulo: string, corpo: string, branch: string): Promise<{ url: string }>;
  aguardarMerge(url: string, timeoutMs: number): Promise<boolean>;
}
export interface Cluster {
  statusRollout(ns: string, nome: string): Promise<{ pronto: boolean; resumo: string }>;
  eventosRecentes(ns: string): Promise<string>;
}
export type Validador = (yaml: string) => Promise<{ ok: boolean; detalhe: string }[]>;

export interface Pedido { app: string; ns: string; imagem: string; replicas: number; portas: number[] }

export async function deployAgente(llm: LLM, repo: Repo, cluster: Cluster, validar: Validador, p: Pedido, opts = { esperaMergeMs: 30 * 60_000, esperaRolloutMs: 10 * 60_000 }) {
  // 1) gerar
  let yaml = '', erros = '';
  for (let volta = 1; volta <= 3; volta++) {
    const r = await llm.chat([
      { role: 'system', content: 'Gere SOMENTE YAML de Deployment e Service para Kubernetes 1.30, seguindo as regras de segurança da empresa (não root, requests/limits, probes, imagem fixada).' },
      { role: 'user', content: `Pedido: ${JSON.stringify(p)}${erros ? `\nCorrija: ${erros}` : ''}` }
    ]);
    yaml = r.content.replace(/^```ya?ml\n?|```$/gm, '').trim();
    const res = await validar(yaml);
    const falhas = res.filter(x => !x.ok);
    if (falhas.length === 0) { erros = ''; break; }
    erros = falhas.map(f => f.detalhe).join('; ');
  }
  if (erros) return { etapa: 'validacao', ok: false as const, motivo: erros };

  // 2) PR
  const branch = `deploy/${p.app}-${Date.now()}`;
  await repo.commitEmBranch(branch, { [`apps/${p.app}/overlays/prod/app.yaml`]: yaml }, `deploy(${p.app}): ${p.imagem}`);
  const pr = await repo.abrirPR(`Deploy ${p.app} ${p.imagem}`, `Gerado por agente.\nImagem: ${p.imagem}\nRéplicas: ${p.replicas}\nValidações: ok.`, branch);

  // 3) humano aprova e faz merge
  if (!(await repo.aguardarMerge(pr.url, opts.esperaMergeMs))) return { etapa: 'aprovacao', ok: false as const, motivo: 'PR não foi aprovado a tempo', pr: pr.url };

  // 4) acompanhar rollout (somente leitura)
  const fim = Date.now() + opts.esperaRolloutMs;
  while (Date.now() < fim) {
    const s = await cluster.statusRollout(p.ns, p.app);
    if (s.pronto) return { etapa: 'rollout', ok: true as const, pr: pr.url, resumo: s.resumo };
    await new Promise(r => setTimeout(r, 10_000));
  }

  // 5) falhou: coletar evidências e abrir PR de reversa (nunca mexe direto no cluster)
  const ev = await cluster.eventosRecentes(p.ns);
  const rev = await repo.abrirPR(`Reverter deploy ${p.app}`, `O rollout não ficou pronto em ${opts.esperaRolloutMs / 60000} min.\nEventos:\n${ev.slice(0, 2000)}`, branch + '-reversa');
  return { etapa: 'rollout', ok: false as const, motivo: 'rollout não concluiu', pr: pr.url, prReversa: rev.url };
}
