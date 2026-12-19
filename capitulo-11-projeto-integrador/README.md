# Capítulo 11 — Projeto Integrador (Capstone)

Código do livro *Engenharia de IA Aplicada*, capítulo 11.

## Como está organizado

- Arquivos com caminho indicado no livro (por exemplo `src/llm.ts`) estão nesse mesmo caminho. **Cada capítulo é um projeto cumulativo**: arquivos de seções posteriores usam os das anteriores.
- `exemplos/<seção>/`: trechos do livro sem caminho próprio, numerados na ordem em que aparecem. Muitos são continuações de trechos anteriores da mesma seção e não rodam sozinhos.
- `comandos/NN.KK.sh`: comandos de terminal da seção. São para executar **passo a passo**, não como um script único.
- Arquivos com sufixo `_2`, `_3`: segunda e terceira versões de um mesmo caminho, que o livro evolui ao longo do capítulo; o livro reapresenta o mesmo arquivo em outra seção, geralmente evoluído; leia o texto da seção para escolher a versão que você quer.
- `test/` (ou `*.test.ts` ao lado do código): testes. Alguns foram **acrescentados na verificação do código** e não aparecem no livro; os que aparecem no livro estão onde o texto indica.

## Dependências (detectadas nos `import`)

`@angular/common`, `@angular/core`, `@angular/forms`, `@google/adk`, `@modelcontextprotocol/client`, `@modelcontextprotocol/fastify`, `@modelcontextprotocol/node`, `@modelcontextprotocol/server`, `fastify`, `pg`, `rxjs`, `vitest`, `zod`

Use Node 22 ou superior. Para TypeScript: `npm i -D typescript tsx @types/node`.

## Verificação

**O que foi verificado:** O monorepo foi montado: core, api e mcp compilam em TypeScript estrito; 23 testes passam no Vitest (RAG com dublês, isolamento por inquilino, agente, planejamento, API e servidor MCP real por HTTP); o front-end Angular compila e seu teste (2) passa. O SQL foi analisado sintaticamente.

**O que não foi verificado:** PostgreSQL com pgvector e RLS, Docker, Kubernetes, CI e provedores de LLM reais. `packages/api/src/servidor.ts` e `packages/agent/src/agent.ts` são esboços que dependem de suas peças de produção.
