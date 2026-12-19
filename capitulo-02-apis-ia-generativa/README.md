# Capítulo 2 — APIs de IA Generativa e Prompt Engineering

Código do livro *Engenharia de IA Aplicada*, capítulo 2.

## Como está organizado

- Arquivos com caminho indicado no livro (por exemplo `src/llm.ts`) estão nesse mesmo caminho. **Cada capítulo é um projeto cumulativo**: arquivos de seções posteriores usam os das anteriores.
- `exemplos/<seção>/`: trechos do livro sem caminho próprio, numerados na ordem em que aparecem. Muitos são continuações de trechos anteriores da mesma seção e não rodam sozinhos.
- `comandos/NN.KK.sh`: comandos de terminal da seção. São para executar **passo a passo**, não como um script único.
- Arquivos com sufixo `_2`, `_3`: segunda e terceira versões de um mesmo caminho, que o livro evolui ao longo do capítulo; o livro reapresenta o mesmo arquivo em outra seção, geralmente evoluído; leia o texto da seção para escolher a versão que você quer.
- `test/` (ou `*.test.ts` ao lado do código): testes. Alguns foram **acrescentados na verificação do código** e não aparecem no livro; os que aparecem no livro estão onde o texto indica.

## Dependências (detectadas nos `import`)

`@anthropic-ai/sdk`, `@google/genai`, `@huggingface/inference`, `@langchain/core`, `@langchain/openai`, `dotenv`, `express`, `express-rate-limit`, `jsonwebtoken`, `openai`, `pino`, `sharp`, `zod`

Use Node 22 ou superior. Para TypeScript: `npm i -D typescript tsx @types/node`.

## Verificação

**O que foi verificado:** Todos os módulos carregam sem erro e os 3 testes do capítulo passam (provedor substituído por dublê). Requer `JWT_SECRET` (16 caracteres ou mais) e `OPENAI_API_KEY` quaisquer no ambiente de teste.

**O que não foi verificado:** Chamadas reais às APIs de IA; o repositório de tickets é um dublê em memória (`src/repos/tickets.mjs`).
