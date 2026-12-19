async function emLotes(itens, concorrencia, fn) {
  const resultados = [];
  let proximo = 0;
  async function trabalhador() {
    while (proximo < itens.length) {
      const i = proximo++;
      resultados[i] = await fn(itens[i], i);
    }
  }
  await Promise.all(Array.from({ length: concorrencia }, trabalhador));
  return resultados;
}

// Exemplo: 4 chamadas simultâneas no máximo
await emLotes(['a','b','c','d','e','f'], 4, async x => { await esperar(200); return x.toUpperCase(); });
