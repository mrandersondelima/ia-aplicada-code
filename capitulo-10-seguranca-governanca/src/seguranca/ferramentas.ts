// src/seguranca/ferramentas.ts
// Política de ferramentas aplicada em CÓDIGO, fora do modelo.
export interface Chamada { ferramenta: string; args: Record<string, unknown> }
export interface PoliticaFerramenta {
  permitida: boolean;
  exigeConfirmacao: boolean;
  validar?: (args: Record<string, unknown>) => string | null; // devolve motivo de recusa ou null
}

export const POLITICAS: Record<string, PoliticaFerramenta> = {
  consultar_pedido: { permitida: true, exigeConfirmacao: false, validar: a => (typeof a.pedidoId === 'string' && /^[A-Z0-9-]{4,20}$/.test(a.pedidoId) ? null : 'pedidoId inválido') },
  reembolsar: {
    permitida: true, exigeConfirmacao: true,
    validar: a => (typeof a.valor === 'number' && a.valor > 0 && a.valor <= 200 ? null : 'valor fora do limite automático de 200')
  },
  enviar_email: {
    permitida: true, exigeConfirmacao: true,
    validar: a => (typeof a.para === 'string' && a.para.endsWith('@lojamais.example') ? null : 'destinatário externo não permitido')
  }
};

export type Decisao = { acao: 'executar' } | { acao: 'pedir_confirmacao'; resumo: string } | { acao: 'recusar'; motivo: string };

export function decidir(c: Chamada, politicas = POLITICAS): Decisao {
  const p = politicas[c.ferramenta];
  if (!p || !p.permitida) return { acao: 'recusar', motivo: `Ferramenta não permitida: ${c.ferramenta}` };
  const erro = p.validar?.(c.args) ?? null;
  if (erro) return { acao: 'recusar', motivo: erro };
  if (p.exigeConfirmacao) return { acao: 'pedir_confirmacao', resumo: `${c.ferramenta}(${JSON.stringify(c.args)})` };
  return { acao: 'executar' };
}
