// src/components/cartao-produto/cartao-produto.ts
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

class CartaoProduto extends HTMLElement {
  static observedAttributes = ['nome', 'preco', 'estoque'];
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  private render() {
    const nome = this.getAttribute('nome') ?? '';
    const preco = Number(this.getAttribute('preco'));
    const estoque = Number(this.getAttribute('estoque') ?? 0);
    const precoOk = Number.isFinite(preco) && preco >= 0;

    const h3 = document.createElement('h3'); h3.textContent = nome;
    const p = document.createElement('p'); p.textContent = precoOk ? brl.format(preco) : 'Preço indisponível';
    const btn = document.createElement('button');
    btn.type = 'button'; btn.textContent = 'Adicionar';
    btn.setAttribute('aria-label', `Adicionar ${nome} ao carrinho`);
    btn.disabled = !(estoque > 0) || !precoOk;
    btn.addEventListener('click', () =>
      this.dispatchEvent(new CustomEvent('adicionar', { detail: { nome, preco }, bubbles: true })));

    const article = document.createElement('article');
    article.append(h3, p);
    if (!(estoque > 0)) { const s = document.createElement('p'); s.textContent = 'Esgotado'; article.append(s); }
    article.append(btn);
    this.replaceChildren(article);        // sem innerHTML: seguro contra XSS
  }
}
customElements.define('cartao-produto', CartaoProduto);
