async ({ id }) => {
  try {
    const c = await repo.buscar(id);
    if (!c) return { content: [{ type: 'text', text: `Cliente ${id} não existe.` }], isError: true };
    return { content: [{ type: 'text', text: JSON.stringify(c) }] };
  } catch (e) {
    console.error('falha em buscar-cliente', e);
    return { content: [{ type: 'text', text: 'Erro interno ao consultar cliente.' }], isError: true };
  }
}
