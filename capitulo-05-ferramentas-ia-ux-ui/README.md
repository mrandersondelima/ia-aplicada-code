# Capítulo 5 — Ferramentas de IA para UX & UI

Código do livro *Engenharia de IA Aplicada*, capítulo 5.

## Como está organizado

- Arquivos com caminho indicado no livro (por exemplo `src/llm.ts`) estão nesse mesmo caminho. **Cada capítulo é um projeto cumulativo**: arquivos de seções posteriores usam os das anteriores.
- `exemplos/<seção>/`: trechos do livro sem caminho próprio, numerados na ordem em que aparecem. Muitos são continuações de trechos anteriores da mesma seção e não rodam sozinhos.
- `comandos/NN.KK.sh`: comandos de terminal da seção. São para executar **passo a passo**, não como um script único.
- Arquivos com sufixo `_2`, `_3`: segunda e terceira versões de um mesmo caminho, que o livro evolui ao longo do capítulo; o livro reapresenta o mesmo arquivo em outra seção, geralmente evoluído; leia o texto da seção para escolher a versão que você quer.
- `test/` (ou `*.test.ts` ao lado do código): testes. Alguns foram **acrescentados na verificação do código** e não aparecem no livro; os que aparecem no livro estão onde o texto indica.

> Os arquivos deste capítulo importam arquivos do **Capítulo 4** (por exemplo `src/llm.ts`). Copie a pasta do Capítulo 4 como base (`capitulo-04-agentes-autonomos/`) e sobreponha esta por cima.

## Dependências (detectadas nos `import`)

`@mcp-ui/client`, `@mcp-ui/server`, `@modelcontextprotocol/server`, `@playwright/test`, `express`, `express-rate-limit`, `firebase`, `jsdom`, `vitest`, `zod`

Use Node 22 ou superior. Para TypeScript: `npm i -D typescript tsx @types/node`.

## Verificação

**O que foi verificado:** Compila (junto com os arquivos do Capítulo 4 que ele importa); o componente `cartao-produto` passa em 6 testes (Vitest + jsdom).

**O que não foi verificado:** Testes de ponta a ponta com Playwright (`e2e/`), código que roda só no navegador e APIs reais.
