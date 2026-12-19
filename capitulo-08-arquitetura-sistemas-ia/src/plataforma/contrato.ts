// src/plataforma/contrato.ts
import * as z from 'zod/v4';

export const PedidoChat = z.object({
  pergunta: z.string().min(1).max(2000),
  conversaId: z.string().regex(/^[a-z0-9-]{8,64}$/).optional(),
  idioma: z.enum(['pt-BR', 'en']).default('pt-BR')
});
export const RespostaChat = z.object({
  resposta: z.string(), fontes: z.array(z.string()), origem: z.enum(['cache', 'modelo', 'humano']),
  versaoApi: z.literal('v1'), idRequisicao: z.string()
});
export type PedidoChat = z.infer<typeof PedidoChat>;

export type CodigoErro = 'requisicao_invalida' | 'nao_autenticado' | 'proibido' | 'limite_de_taxa' | 'quota_diaria_excedida' | 'indisponivel' | 'erro_interno';
export interface ErroApi { codigo: CodigoErro; mensagem: string; retentavel: boolean; idRequisicao: string; detalhes?: unknown }
export const STATUS_HTTP: Record<CodigoErro, number> = { requisicao_invalida: 400, nao_autenticado: 401, proibido: 403, limite_de_taxa: 429, quota_diaria_excedida: 429, indisponivel: 503, erro_interno: 500 };
export const RETENTAVEL: Record<CodigoErro, boolean> = { requisicao_invalida: false, nao_autenticado: false, proibido: false, limite_de_taxa: true, quota_diaria_excedida: false, indisponivel: true, erro_interno: true };

export function validarPedido(corpo: unknown, idRequisicao: string): { ok: true; pedido: PedidoChat } | { ok: false; erro: ErroApi } {
  const p = PedidoChat.safeParse(corpo);
  if (p.success) return { ok: true, pedido: p.data };
  return { ok: false, erro: { codigo: 'requisicao_invalida', mensagem: 'Pedido inválido', retentavel: false, idRequisicao, detalhes: p.error.issues.map(i => ({ campo: i.path.join('.'), problema: i.message })) } };
}

/** Qualquer exceção interna vira um erro padronizado; detalhes internos nunca vazam. */
export const paraErroApi = (e: unknown, idRequisicao: string): ErroApi => {
  const codigo: CodigoErro = e instanceof Error && e.name === 'ErroOrcamento' ? 'quota_diaria_excedida' : e instanceof Error && e.name === 'ErroPolitica' ? 'proibido' : 'erro_interno';
  return { codigo, mensagem: codigo === 'erro_interno' ? 'Erro interno' : (e as Error).message, retentavel: RETENTAVEL[codigo], idRequisicao };
};
