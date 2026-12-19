// Um componente em JS puro, como Web Component
class CartaoProduto extends HTMLElement {
  static observedAttributes = ['nome', 'preco'];
  attributeChangedCallback() { this.render(); }
  connectedCallback() { this.render(); }
  render() {
    const preco = Number(this.getAttribute('preco') ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    this.innerHTML = `<article><h3>${this.getAttribute('nome') ?? ''}</h3><p>${preco}</p></article>`;
  }
}
customElements.define('cartao-produto', CartaoProduto);
// uso: <cartao-produto nome="Café" preco="12.5"></cartao-produto>
