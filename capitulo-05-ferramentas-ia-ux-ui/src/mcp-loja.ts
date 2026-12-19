// src/mcp-loja.ts
import * as z from 'zod/v4';
import { McpServer } from '@modelcontextprotocol/server';      // pacote conforme o Capítulo 3; confirme na sua versão
import { Loja } from './loja.js';

const texto = (o: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(o) }] });
const erro = (e: unknown) => ({ isError: true, content: [{ type: 'text' as const, text: (e as Error).message }] });

export function criarServidorLoja(loja: Loja, usuarioDoTeste = 'tester') {
  const s = new McpServer({ name: 'loja-cafe', version: '1.0.0' });

  s.registerTool('listar_produtos', {
    description: 'Lista os produtos da loja com preço e estoque. Somente leitura.',
    inputSchema: { apenasDisponiveis: z.boolean().optional() }
  }, async ({ apenasDisponiveis }) => texto(loja.listarProdutos(apenasDisponiveis)));

  s.registerTool('adicionar_ao_carrinho', {
    description: 'Adiciona uma quantidade (1 a 20) de um produto ao carrinho do usuário atual.',
    inputSchema: { produtoId: z.string(), qtd: z.number().int().min(1).max(20) }
  }, async ({ produtoId, qtd }) => { try { return texto(loja.adicionar(usuarioDoTeste, produtoId, qtd)); } catch (e) { return erro(e); } });

  s.registerTool('ver_carrinho', { description: 'Mostra o carrinho e o total.', inputSchema: {} },
    async () => texto(loja.carrinho(usuarioDoTeste)));

  s.registerTool('finalizar_pedido', {
    description: 'Finaliza a compra do carrinho. Ação com efeito colateral: reduz estoque.',
    inputSchema: {}
  }, async () => { try { return texto(loja.finalizar(usuarioDoTeste)); } catch (e) { return erro(e); } });

  return s;
}
