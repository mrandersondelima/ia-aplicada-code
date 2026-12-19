import { createUIResource } from '@mcp-ui/server';

const escapar = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

server.registerTool('mostrar_produtos', {
  description: 'Mostra os produtos disponíveis em uma lista interativa.', inputSchema: {}
}, async () => {
  const itens = loja.listarProdutos(true);
  const html = `<ul style="font-family:system-ui">${itens.map(p =>
    `<li>${escapar(p.nome)} — R$ ${p.preco.toFixed(2)} <button data-id="${escapar(p.id)}">Adicionar</button></li>`).join('')}</ul>
    <script>document.addEventListener('click', e => { const id = e.target.dataset?.id; if (!id) return;
      parent.postMessage({ type: 'tool', payload: { toolName: 'adicionar_ao_carrinho', params: { produtoId: id, qtd: 1 } } }, '*'); });</script>`;
  const ui = await createUIResource({ uri: 'ui://loja/produtos', content: { type: 'rawHtml', htmlString: html }, encoding: 'text' });
  return { content: [ui] };
});
