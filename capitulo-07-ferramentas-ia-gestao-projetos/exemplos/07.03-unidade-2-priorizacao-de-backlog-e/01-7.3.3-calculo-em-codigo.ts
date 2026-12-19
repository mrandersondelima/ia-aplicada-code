/** Quanto cada premissa precisa mudar para o item subir de posição? */
export function sensibilidade(itens: ItemRICE[], id: string, variacao = 0.2) {
  const base = ordenarPor(itens, rice).map(x => x.item.id);
  const campos: (keyof Pick<ItemRICE, 'alcance' | 'impacto' | 'confianca' | 'esforco'>)[] = ['alcance', 'impacto', 'confianca', 'esforco'];
  return campos.map(c => {
    const simulado = itens.map(i => i.id === id ? { ...i, [c]: c === 'esforco' ? i[c] * (1 - variacao) : Math.min(c === 'confianca' ? 1 : Infinity, i[c] * (1 + variacao)) } : i);
    const nova = ordenarPor(simulado, rice).map(x => x.item.id);
    return { campo: c, posicaoAntes: base.indexOf(id) + 1, posicaoDepois: nova.indexOf(id) + 1 };
  });
}
