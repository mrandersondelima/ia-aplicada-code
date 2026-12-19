export class DisjuntorDeCircuito {
  private falhas = 0; private abertoAte = 0;
  constructor(private limite = 5, private pausaMs = 60_000) {}
  async executar<T>(fn: () => Promise<T>): Promise<T> {
    if (Date.now() < this.abertoAte) throw new Error('Serviço temporariamente indisponível (circuito aberto).');
    try { const r = await fn(); this.falhas = 0; return r; }
    catch (e) { if (++this.falhas >= this.limite) { this.abertoAte = Date.now() + this.pausaMs; this.falhas = 0; } throw e; }
  }
}
