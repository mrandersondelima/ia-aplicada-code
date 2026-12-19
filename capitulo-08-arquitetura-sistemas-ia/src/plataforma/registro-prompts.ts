// src/plataforma/registro-prompts.ts
export interface VersaoPrompt { versao: string; texto: string; fracao?: number }        // fracao: parcela do tráfego (0 a 1) no canary

const hash32 = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const balde = (chave: string) => hash32(chave) / 0x100000000;                    // determinístico em [0, 1)

export class RegistroDePrompts {
  private m = new Map<string, { estavel: VersaoPrompt; canario?: VersaoPrompt; historico: VersaoPrompt[] }>();
  private obter(nome: string) { const e = this.m.get(nome); if (!e) throw new Error(`Prompt inexistente: ${nome}`); return e; }

  publicarEstavel(nome: string, versao: string, texto: string) {
    const v = { versao, texto }, e = this.m.get(nome);
    if (e) { e.historico.push(e.estavel); e.estavel = v; e.canario = undefined; } else this.m.set(nome, { estavel: v, historico: [] });
  }
  iniciarCanario(nome: string, versao: string, texto: string, fracao: number) {
    if (fracao <= 0 || fracao > 1) throw new Error('A fração deve estar entre 0 (exclusive) e 1'); this.obter(nome).canario = { versao, texto, fracao };
  }
  promover(nome: string) { const e = this.obter(nome); if (!e.canario) throw new Error('Não há canary para promover'); this.publicarEstavel(nome, e.canario.versao, e.canario.texto); }
  /** Cancela o canary; sem canary, volta à versão estável anterior. Devolve a versão ativa depois da reversão. */
  reverter(nome: string): string {
    const e = this.obter(nome);
    if (e.canario) { e.canario = undefined; return e.estavel.versao; }
    const anterior = e.historico.pop(); if (!anterior) throw new Error('Não há versão anterior'); e.estavel = anterior; return anterior.versao;
  }
  resolver(nome: string, chaveUsuario: string): VersaoPrompt {
    const e = this.obter(nome);
    return e.canario && balde(`${nome}:${chaveUsuario}`) < (e.canario.fracao ?? 0) ? e.canario : e.estavel;
  }
}
