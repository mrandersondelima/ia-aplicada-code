function custoEstimado(uso, preco = { entrada: 0.15, saida: 0.60 }) {  // US$ por milhão (exemplo)
  return (uso.entrada * preco.entrada + uso.saida * preco.saida) / 1e6;
}
