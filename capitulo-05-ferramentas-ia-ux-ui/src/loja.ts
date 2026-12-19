// src/loja.ts
export interface Produto { id: string; nome: string; preco: number; estoque: number }
export interface ItemCarrinho { produtoId: string; qtd: number }

export class Loja {
  private produtos = new Map<string, Produto>();
  private carrinhos = new Map<string, ItemCarrinho[]>();
  private pedidos: { id: string; usuario: string; total: number }[] = [];

  constructor(seed: Produto[]) { seed.forEach(p => this.produtos.set(p.id, { ...p })); }

  listarProdutos(apenasDisponiveis = false) {
    return [...this.produtos.values()].filter(p => !apenasDisponiveis || p.estoque > 0);
  }
  adicionar(usuario: string, produtoId: string, qtd: number) {
    if (!Number.isInteger(qtd) || qtd < 1 || qtd > 20) throw new Error('Quantidade inválida (1 a 20).');
    const p = this.produtos.get(produtoId); if (!p) throw new Error(`Produto inexistente: ${produtoId}`);
    const c = this.carrinhos.get(usuario) ?? [];
    const atual = c.find(i => i.produtoId === produtoId)?.qtd ?? 0;
    if (atual + qtd > p.estoque) throw new Error(`Estoque insuficiente de ${p.nome} (disponível: ${p.estoque}).`);
    const item = c.find(i => i.produtoId === produtoId); if (item) item.qtd += qtd; else c.push({ produtoId, qtd });
    this.carrinhos.set(usuario, c); return this.carrinho(usuario);
  }
  carrinho(usuario: string) {
    const itens = (this.carrinhos.get(usuario) ?? []).map(i => ({ ...i, nome: this.produtos.get(i.produtoId)!.nome, subtotal: this.produtos.get(i.produtoId)!.preco * i.qtd }));
    return { itens, total: +itens.reduce((s, i) => s + i.subtotal, 0).toFixed(2) };
  }
  finalizar(usuario: string) {
    const c = this.carrinho(usuario); if (c.itens.length === 0) throw new Error('Carrinho vazio.');
    for (const i of c.itens) this.produtos.get(i.produtoId)!.estoque -= i.qtd;
    this.carrinhos.delete(usuario);
    const pedido = { id: `P${this.pedidos.length + 1}`, usuario, total: c.total }; this.pedidos.push(pedido); return pedido;
  }
}
