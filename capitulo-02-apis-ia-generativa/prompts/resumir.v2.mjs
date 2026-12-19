// prompts/resumir.v2.mjs
export const resumir = {
  id: 'resumir', versao: 2,
  system: 'Você resume textos em português para o público indicado, sem inventar informações.',
  usuario: ({ publico, maxPalavras, texto }) => `Público: ${publico}
Tamanho máximo: ${maxPalavras} palavras.
Resuma o texto entre <texto></texto>. Use apenas informações do texto.

<texto>
${texto}
</texto>`,
};
