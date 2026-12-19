// packages/api/src/seguranca.ts
import { createHash, randomBytes } from 'node:crypto';

export const hashDaChave = (chave: string) => createHash('sha256').update(chave).digest('hex');
export const gerarChave = () => `bv_${randomBytes(32).toString('base64url')}`;

export interface ChavesDeApi { resolver(chave: string): Promise<{ tenantId: string } | undefined> }

export class ChavesEmMemoria implements ChavesDeApi {
  private porHash = new Map<string, string>();
  registrar(chave: string, tenantId: string) { this.porHash.set(hashDaChave(chave), tenantId); }
  revogar(chave: string) { this.porHash.delete(hashDaChave(chave)); }
  async resolver(chave: string) {
    const t = this.porHash.get(hashDaChave(chave));
    return t ? { tenantId: t } : undefined;
  }
}

export class LimitadorDeTaxa {
  private baldes = new Map<string, { fichas: number; ultimo: number }>();
  constructor(private capacidade: number, private recargaPorSegundo: number, private agora: () => number = Date.now) {}

  tentar(chave: string): { permitido: boolean; reTentarEmSeg: number } {
    const t = this.agora();
    const b = this.baldes.get(chave) ?? { fichas: this.capacidade, ultimo: t };
    b.fichas = Math.min(this.capacidade, b.fichas + ((t - b.ultimo) / 1000) * this.recargaPorSegundo);
    b.ultimo = t;
    this.baldes.set(chave, b);
    if (b.fichas >= 1) { b.fichas -= 1; return { permitido: true, reTentarEmSeg: 0 }; }
    return { permitido: false, reTentarEmSeg: Math.ceil((1 - b.fichas) / this.recargaPorSegundo) };
  }
}

/** Uso mensal em memória (a versão real grava na tabela `uso`). */
export class UsoEmMemoria {
  private porInquilino = new Map<string, { perguntas: number; custoUsd: number }>();
  registrar(tenantId: string, custoUsd: number) {
    const u = this.porInquilino.get(tenantId) ?? { perguntas: 0, custoUsd: 0 };
    u.perguntas += 1; u.custoUsd += custoUsd;
    this.porInquilino.set(tenantId, u);
  }
  resumo(tenantId: string) { return { ...(this.porInquilino.get(tenantId) ?? { perguntas: 0, custoUsd: 0 }) }; }
}
