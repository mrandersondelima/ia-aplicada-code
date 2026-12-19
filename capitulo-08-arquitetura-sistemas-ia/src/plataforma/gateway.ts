// src/plataforma/gateway.ts
import { contarTokens } from '../kit/llm.js';

/** Balão de fichas (token bucket): permite rajadas até `capacidade` e repõe `porSegundo` fichas por segundo. */
export class BaldeDeFichas {
  private fichas: number; private ultimo: number;
  constructor(private capacidade: number, private porSegundo: number, private agora: () => number = Date.now) { this.fichas = capacidade; this.ultimo = agora(); }
  tentar(custo = 1): boolean {
    const t = this.agora();
    this.fichas = Math.min(this.capacidade, this.fichas + ((t - this.ultimo) / 1000) * this.porSegundo); this.ultimo = t;
    if (this.fichas >= custo) { this.fichas -= custo; return true; }
    return false;
  }
}

/** Quota diária de TOKENS DE MODELO por inquilino (diferente das "fichas" de taxa). */
export class QuotaDiaria {
  private usados = new Map<string, { dia: string; tokens: number }>();
  constructor(private limite: number, private hoje: () => string = () => new Date().toISOString().slice(0, 10)) {}
  tentar(tenant: string, tokens: number): { ok: boolean; restante: number } {
    const dia = this.hoje(), u = this.usados.get(tenant), atual = u && u.dia === dia ? u.tokens : 0;
    if (atual + tokens > this.limite) return { ok: false, restante: Math.max(0, this.limite - atual) };
    this.usados.set(tenant, { dia, tokens: atual + tokens });
    return { ok: true, restante: this.limite - atual - tokens };
  }
}

export interface Req { metodo: string; caminho: string; cabecalhos: Record<string, string>; corpo?: unknown; tamanho: number; ctx: { idRequisicao: string; tenant?: string } }
export interface Resp { status: number; corpo: unknown; cabecalhos?: Record<string, string> }
export type Passo = (req: Req, prox: () => Promise<Resp>) => Promise<Resp>;

/** Encadeia os passos; cada um pode responder sozinho (e interromper a cadeia) ou chamar `prox()`. */
export const compor = (passos: Passo[], final: (req: Req) => Promise<Resp>) => (req: Req): Promise<Resp> => {
  const executar = (i: number): Promise<Resp> => i === passos.length ? final(req) : passos[i](req, () => executar(i + 1));
  return executar(0);
};

const erro = (status: number, codigo: string, retentavel: boolean, extra: Record<string, unknown> = {}): Resp => ({ status, corpo: { codigo, retentavel, ...extra } });

export const comIdRequisicao = (novoId: () => string): Passo => async (req, prox) => {
  req.ctx.idRequisicao = req.cabecalhos['x-request-id'] ?? novoId();
  const r = await prox(); return { ...r, cabecalhos: { ...r.cabecalhos, 'x-request-id': req.ctx.idRequisicao } };
};
export const comLimiteDeTamanho = (maxBytes: number): Passo => async (req, prox) => req.tamanho > maxBytes ? erro(413, 'corpo_grande', false) : prox();

/** Simplificado: mapeia um token opaco a um inquilino. Em produção: valide a assinatura e as claims de um JWT/OIDC. */
export const comAutenticacao = (tokens: Map<string, string>): Passo => async (req, prox) => {
  const h = req.cabecalhos['authorization'] ?? '', tenant = h.startsWith('Bearer ') ? tokens.get(h.slice(7)) : undefined;
  if (!tenant) return erro(401, 'nao_autenticado', false);
  req.ctx.tenant = tenant; return prox();
};
export const comRateLimit = (capacidade: number, porSegundo: number, agora?: () => number): Passo => {
  const baldes = new Map<string, BaldeDeFichas>();
  return async (req, prox) => {
    const t = req.ctx.tenant!; let b = baldes.get(t); if (!b) { b = new BaldeDeFichas(capacidade, porSegundo, agora); baldes.set(t, b); }
    return b.tentar() ? prox() : { ...erro(429, 'limite_de_taxa', true), cabecalhos: { 'retry-after': '1' } };
  };
};
/** Reserva uma ESTIMATIVA de tokens (entrada + saída máxima) antes de gastar; a conciliação com o uso real é feita depois. */
export const comQuotaDeTokens = (quota: QuotaDiaria, estimar: (req: Req) => number): Passo => async (req, prox) => {
  const q = quota.tentar(req.ctx.tenant!, estimar(req));
  return q.ok ? prox() : erro(429, 'quota_diaria_excedida', false, { restante: q.restante });
};
export const estimarTokens = (maxSaida: number) => (req: Req) => contarTokens(JSON.stringify(req.corpo ?? '')) + maxSaida;

// Montagem: a ORDEM importa. Barato e barrador primeiro; autentica antes de limitar por inquilino.
// const app = compor([comIdRequisicao(randomUUID), comLimiteDeTamanho(32_000), comAutenticacao(tokens), comRateLimit(10, 5), comQuotaDeTokens(quota, estimarTokens(1000))], tratar);
