const ArgsCrescimento = z.object({ antes: z.number(), depois: z.number() });
export const crescimento: Ferramenta<typeof ArgsCrescimento> = {
  nome: 'calcular-crescimento',
  descricao: 'Variação percentual entre dois valores (depois - antes) / antes.',
  args: ArgsCrescimento,
  async executar({ antes, depois }) {
    if (antes === 0) throw new Error('Valor inicial zero: variação indefinida');
    return `${(((depois - antes) / antes) * 100).toFixed(1)}%`;
  }
};
