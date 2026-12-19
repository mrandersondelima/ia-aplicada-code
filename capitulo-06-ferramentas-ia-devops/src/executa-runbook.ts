// src/executa-runbook.ts
export interface Passo { id: string; descricao: string; tipo: 'leitura' | 'escrita'; comando?: string[]; acao?: unknown; condicao?: string }
export interface Execucao { passo: string; resultado: 'ok' | 'falhou' | 'aguardando-aprovacao' | 'pulado'; saida?: string }

const COMANDOS_LEITURA = new Set(['kubectl get', 'kubectl logs', 'kubectl describe', 'kubectl top']);   // lista de permissão

export async function rodarRunbook(
  passos: Passo[],
  io: { exec(cmd: string[]): Promise<string>; pedirAprovacao(p: Passo, contexto: Execucao[]): Promise<string>; condicaoOk(c: string, ctx: Execucao[]): Promise<boolean> },
  limite = 20
): Promise<Execucao[]> {
  const log: Execucao[] = [];
  for (const p of passos.slice(0, limite)) {
    if (p.condicao && !(await io.condicaoOk(p.condicao, log))) { log.push({ passo: p.id, resultado: 'pulado' }); continue; }
    if (p.tipo === 'escrita') { log.push({ passo: p.id, resultado: 'aguardando-aprovacao', saida: await io.pedirAprovacao(p, log) }); continue; }   // nunca executa escrita sozinho
    const prefixo = (p.comando ?? []).slice(0, 2).join(' ');
    if (!COMANDOS_LEITURA.has(prefixo)) { log.push({ passo: p.id, resultado: 'falhou', saida: `Comando fora da lista de permissão: ${prefixo}` }); break; }
    try { log.push({ passo: p.id, resultado: 'ok', saida: (await io.exec(p.comando!)).slice(0, 4000) }); }
    catch (e) { log.push({ passo: p.id, resultado: 'falhou', saida: (e as Error).message }); break; }
  }
  return log;
}
