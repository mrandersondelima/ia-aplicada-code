export class Disjuntor {
  private falhas = 0; private abertoAte = 0;
  constructor(private limite = 2, private pausaMs = 15 * 60_000) {}
  permitido(agora = Date.now()) { return agora >= this.abertoAte; }
  sucesso() { this.falhas = 0; }
  falha(agora = Date.now()) { if (++this.falhas >= this.limite) this.abertoAte = agora + this.pausaMs; }
}
