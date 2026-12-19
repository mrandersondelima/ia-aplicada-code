// src/tools/dados.ts
import * as z from 'zod/v4';
import type { Ferramenta } from '../ferramentas.js';
const BASE: Record<string, { vendas2025: number; vendas2026: number; regiao: string }> = {
  alfa: { vendas2025: 120, vendas2026: 150, regiao: 'Nordeste' },
  beta: { vendas2025: 200, vendas2026: 180, regiao: 'Sudeste' },
  gama: { vendas2025: 90, vendas2026: 135, regiao: 'Sul' }
};
const Args = z.object({ produto: z.string().min(2) });
export const dadosProduto: Ferramenta<typeof Args> = {
  nome: 'dados-produto',
  descricao: 'Vendas (milhares de unidades) de 2025 e 2026 e região principal de um produto (alfa, beta ou gama).',
  args: Args,
  async executar({ produto }) {
    const d = BASE[produto.toLowerCase()];
    if (!d) throw new Error(`Produto desconhecido: ${produto}. Opções: ${Object.keys(BASE).join(', ')}`);
    return `${produto}: 2025=${d.vendas2025}, 2026=${d.vendas2026}, região=${d.regiao}`;
  }
};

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
