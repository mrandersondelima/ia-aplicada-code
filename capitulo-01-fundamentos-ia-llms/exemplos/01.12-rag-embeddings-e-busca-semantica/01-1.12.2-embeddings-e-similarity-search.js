// Busca semântica ingênua, em memória: compara a consulta com todos os trechos
function topK(vetorConsulta, itens, k = 3) {
  return itens
    .map(it => ({ ...it, score: cosseno(vetorConsulta, it.vetor) }))  // cosseno da seção 1.2
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
