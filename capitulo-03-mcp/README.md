# Capítulo 3 — MCP (Model Context Protocol)

Código do livro *Engenharia de IA Aplicada*, capítulo 3.

## Como está organizado

- Arquivos com caminho indicado no livro (por exemplo `src/llm.ts`) estão nesse mesmo caminho. **Cada capítulo é um projeto cumulativo**: arquivos de seções posteriores usam os das anteriores.
- `exemplos/<seção>/`: trechos do livro sem caminho próprio, numerados na ordem em que aparecem. Muitos são continuações de trechos anteriores da mesma seção e não rodam sozinhos.
- `comandos/NN.KK.sh`: comandos de terminal da seção. São para executar **passo a passo**, não como um script único.
- Arquivos com sufixo `_2`, `_3`: segunda e terceira versões de um mesmo caminho, que o livro evolui ao longo do capítulo; o livro reapresenta o mesmo arquivo em outra seção, geralmente evoluído; leia o texto da seção para escolher a versão que você quer.
- `test/` (ou `*.test.ts` ao lado do código): testes. Alguns foram **acrescentados na verificação do código** e não aparecem no livro; os que aparecem no livro estão onde o texto indica.

## Dependências (detectadas nos `import`)

`@anthropic-ai/sdk`, `@modelcontextprotocol/client`, `@modelcontextprotocol/express`, `@modelcontextprotocol/node`, `@modelcontextprotocol/server`, `express`, `zod`

Use Node 22 ou superior. Para TypeScript: `npm i -D typescript tsx @types/node`.

## Verificação

**O que foi verificado:** Compila em TypeScript estrito contra o SDK v2 do MCP; 6 testes passam com servidor e cliente MCP reais.

**O que não foi verificado:** Servidores remotos, OAuth real, clientes de terceiros; CRM e ERP são dublês em memória (`src/crm/crmApi.ts`, `src/legado/adaptadorErp.ts`).
