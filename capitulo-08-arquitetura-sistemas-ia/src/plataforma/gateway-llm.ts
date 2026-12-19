// src/plataforma/gateway-llm.ts
import { ErroTransitorio, type LLM, type Resposta } from '../kit/llm.js';

export class ErroOrcamento extends Error { constructor(readonly equipe: string) { super(`Orçamento da equipe ${equipe} esgotado`); this.name = 'ErroOrcamento'; } }

export class Contabilidade {
  private porEquipe = new Map<string, { custoUSD: number; chamadas: number; tokensIn: number; tokensOut: number }>();
  registrar(equipe: string, r: Resposta) {
    const a = this.de(equipe); a.custoUSD += r.custoUSD; a.chamadas++; a.tokensIn += r.tokensEntrada; a.tokensOut += r.tokensSaida; this.porEquipe.set(equipe, a);
  }
  de(equipe: string) { return this.porEquipe.get(equipe) ?? { custoUSD: 0, chamadas: 0, tokensIn: 0, tokensOut: 0 }; }
  get todas() { return Object.fromEntries(this.porEquipe); }
}

export function gatewayDeLLM(o: { provedores: LLM[]; equipe: string; contab: Contabilidade; orcamentoUSD?: number; tentarOutro?: (e: unknown) => boolean }): LLM {
  if (!o.provedores.length) throw new Error('Informe ao menos um provedor');
  const tentarOutro = o.tentarOutro ?? (e => e instanceof ErroTransitorio);
  return {
    nome: `gateway(${o.provedores.map(p => p.nome).join('>')})`,
    async chat(msgs, op) {
      if (o.orcamentoUSD !== undefined && o.contab.de(o.equipe).custoUSD >= o.orcamentoUSD) throw new ErroOrcamento(o.equipe);
      let ultimo: unknown;
      for (const p of o.provedores) {
        try { const r = await p.chat(msgs, op); o.contab.registrar(o.equipe, r); return r; }
        catch (e) { ultimo = e; if (!tentarOutro(e)) throw e; }        // erro permanente (ex.: pedido inválido): não adianta trocar de provedor
      }
      throw ultimo;
    }
  };
}
