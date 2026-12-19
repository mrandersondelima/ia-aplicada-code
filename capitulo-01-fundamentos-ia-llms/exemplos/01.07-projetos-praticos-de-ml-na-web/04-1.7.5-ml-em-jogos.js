class Cerebro {
  constructor(pesos) {
    // 3 entradas -> 4 ocultos -> 1 saída
    this.w1 = pesos?.w1 ?? Array.from({length: 12}, () => Math.random() * 2 - 1);
    this.w2 = pesos?.w2 ?? Array.from({length: 4}, () => Math.random() * 2 - 1);
  }
  decidir([altura, dist, abertura]) {
    const h = [0, 1, 2, 3].map(j => Math.tanh(
      altura * this.w1[j] + dist * this.w1[4 + j] + abertura * this.w1[8 + j]));
    const saida = h.reduce((s, v, j) => s + v * this.w2[j], 0);
    return saida > 0;                                  // pular?
  }
  mutar(taxa = 0.1) {
    const m = w => w.map(x => Math.random() < taxa ? x + (Math.random() - 0.5) : x);
    return new Cerebro({ w1: m(this.w1), w2: m(this.w2) });
  }
}

// Ao fim de cada geração: ordene aves por pontuação, mantenha as 10% melhores
// e preencha a população com mutações delas.
