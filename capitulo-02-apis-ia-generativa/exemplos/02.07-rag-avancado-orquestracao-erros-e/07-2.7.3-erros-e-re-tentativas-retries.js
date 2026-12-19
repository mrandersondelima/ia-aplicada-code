async function geraComFallback(args, ordem = [['openai', 'gpt-6-luna'], ['anthropic', 'claude-haiku-4-5']]) {
  let erro;
  for (const [provedor, modelo] of ordem) {
    try { return { ...(await comRetry(() => gerar(provedor, { ...args, modelo }))), provedor, modelo }; }
    catch (e) { erro = e; console.warn(`falhou ${provedor}/${modelo}:`, e.message); }
  }
  throw erro;
}
