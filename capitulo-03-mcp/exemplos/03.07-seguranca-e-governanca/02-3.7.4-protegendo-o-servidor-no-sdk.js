async ({ contaId }, ctx) => {
  const quem = ctx.http?.authInfo;
  if (!quem) return { content: [{ type: 'text', text: 'Não autenticado.' }], isError: true };
  if (!(await permissoes.podeVerConta(quem.clientId, contaId))) {
    return { content: [{ type: 'text', text: 'Sem permissão para esta conta.' }], isError: true };
  }
  // ...segue
}
