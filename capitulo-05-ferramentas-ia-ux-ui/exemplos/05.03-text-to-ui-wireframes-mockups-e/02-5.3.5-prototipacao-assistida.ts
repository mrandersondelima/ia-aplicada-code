// protótipo mínimo: roteamento por hash em HTML puro
const telas: Record<string, string> = {
  '#/': '<h1>Loja</h1><a href="#/carrinho">Carrinho</a>',
  '#/carrinho': '<h1>Carrinho</h1><a href="#/pagamento">Pagar</a>',
  '#/pagamento': '<h1>Pagamento</h1><button id="ok">Confirmar</button>'
};
const render = () => { document.querySelector('main')!.innerHTML = telas[location.hash || '#/'] ?? '<h1>Não encontrada</h1>'; };
addEventListener('hashchange', render); render();
