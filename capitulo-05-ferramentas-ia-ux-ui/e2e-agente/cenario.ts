// e2e-agente/cenario.ts
import type { LLM } from '../src/llm.js';
import { Loja } from '../src/loja.js';
import { Toolbox } from '../src/ferramentas.js';
import { agenteSeguro } from '../src/agenteSeguro.js';

export async function rodarCenario(llm: LLM, tools: Toolbox, guarda: any, obs: any, loja: Loja) {
  const r = await agenteSeguro(llm, tools, guarda, async () => false, obs,
    `Cenário: compre 2 unidades do produto "cafe" e finalize o pedido. Depois responda APENAS JSON {"passou":boolean,"observacoes":"..."}.`,
    { maxPassos: 8, maxTokens: 30_000, maxMs: 60_000 });

  // Verificação independente do modelo: o estado do sistema é a fonte da verdade
  const estoqueEsperado = 10 - 2;                                   // seed: café com estoque 10
  const estoqueReal = loja.listarProdutos().find(p => p.id === 'cafe')!.estoque;
  const carrinhoVazio = loja.carrinho('tester').itens.length === 0;
  const modelo = JSON.parse(r.resposta.match(/\{[\s\S]*\}/)?.[0] ?? '{"passou":false}');

  return { modeloDisse: modelo.passou === true, estadoOk: estoqueReal === estoqueEsperado && carrinhoVazio, passos: r.passos, motivo: r.motivo };
}
