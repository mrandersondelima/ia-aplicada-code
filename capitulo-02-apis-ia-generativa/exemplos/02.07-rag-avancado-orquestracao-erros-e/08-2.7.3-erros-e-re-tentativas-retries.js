class Disjuntor {
  constructor(limite = 5, pausaMs = 30_000) { Object.assign(this, { limite, pausaMs, falhas: 0, abertoAte: 0 }); }
  async chamar(fn) {
    if (Date.now() < this.abertoAte) throw new Error('disjuntor aberto');
    try { const r = await fn(); this.falhas = 0; return r; }
    catch (e) { if (++this.falhas >= this.limite) this.abertoAte = Date.now() + this.pausaMs; throw e; }
  }
}
