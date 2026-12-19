// src/bots/ata-para-board.ts
import type { Quadro, Mensageiro, NovaTarefa } from '../integracoes/contrato.js';
import type { Trilha } from '../governanca/auditoria.js';

export interface AcaoDaAta { id: string; descricao: string; responsavel: string | null; prazo: string | null }

export async function publicarAcoes(o: {
  reuniaoId: string; ataUrl: string; acoes: AcaoDaAta[]; confirmadasPor: string;
  quadro: Quadro; msg?: Mensageiro; canal?: string; pessoas: Record<string, string>; trilha: Trilha; simular?: boolean;
}) {
  const saidas: { acao: string; resultado: 'criada' | 'ja-existia' | 'simulada' | 'erro'; url?: string; erro?: string }[] = [];
  for (const a of o.acoes) {
    const tarefa: NovaTarefa = {
      chaveIdempotencia: `${o.reuniaoId}:${a.id}`, titulo: a.descricao.slice(0, 120), descricao: a.descricao,
      responsavel: a.responsavel ? o.pessoas[a.responsavel] : undefined, prazo: a.prazo ?? undefined, rotulos: ['origem-reuniao'], origemUrl: o.ataUrl
    };
    if (a.responsavel && !tarefa.responsavel) { saidas.push({ acao: a.id, resultado: 'erro', erro: `Sem mapeamento para ${a.responsavel}` }); continue; }      // não cria com dono errado
    if (o.simular) { saidas.push({ acao: a.id, resultado: 'simulada' }); continue; }
    try {
      const r = await o.quadro.criarTarefa(tarefa);
      saidas.push({ acao: a.id, resultado: r.jaExistia ? 'ja-existia' : 'criada', url: r.url });
      o.trilha.registrar({ em: new Date().toISOString(), ator: { tipo: 'sistema', id: 'bot-ata-para-board', acionadoPor: o.confirmadasPor }, acao: r.jaExistia ? 'tarefa-ja-existia' : 'criar-tarefa', alvo: r.id, entradas: { reuniao: o.reuniaoId, acao: a.id, quadro: o.quadro.nome }, resultado: 'ok', aprovadoPor: o.confirmadasPor });
    } catch (e) {
      saidas.push({ acao: a.id, resultado: 'erro', erro: (e as Error).message });
      o.trilha.registrar({ em: new Date().toISOString(), ator: { tipo: 'sistema', id: 'bot-ata-para-board', acionadoPor: o.confirmadasPor }, acao: 'criar-tarefa', alvo: a.id, entradas: { reuniao: o.reuniaoId }, resultado: 'erro' });
    }
  }
  if (o.msg && o.canal && !o.simular) {
    const criadas = saidas.filter(s => s.resultado === 'criada').length;
    await o.msg.enviar(o.canal, `Ata ${o.reuniaoId} publicada: ${criadas} ações criadas no board. Ata: ${o.ataUrl}`);
  }
  return saidas;
}
