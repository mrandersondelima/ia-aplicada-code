# Capítulo 1 — Fundamentos de IA e LLMs para Programadores

Código do livro *Engenharia de IA Aplicada*, capítulo 1.

## Como está organizado

- Arquivos com caminho indicado no livro (por exemplo `src/llm.ts`) estão nesse mesmo caminho. **Cada capítulo é um projeto cumulativo**: arquivos de seções posteriores usam os das anteriores.
- `exemplos/<seção>/`: trechos do livro sem caminho próprio, numerados na ordem em que aparecem. Muitos são continuações de trechos anteriores da mesma seção e não rodam sozinhos.
- `comandos/NN.KK.sh`: comandos de terminal da seção. São para executar **passo a passo**, não como um script único.
- Arquivos com sufixo `_2`, `_3`: segunda e terceira versões de um mesmo caminho, que o livro evolui ao longo do capítulo; o livro reapresenta o mesmo arquivo em outra seção, geralmente evoluído; leia o texto da seção para escolher a versão que você quer.
- `test/` (ou `*.test.ts` ao lado do código): testes. Alguns foram **acrescentados na verificação do código** e não aparecem no livro; os que aparecem no livro estão onde o texto indica.

## Dependências (detectadas nos `import`)

`@modelcontextprotocol/server`, `@tensorflow-models/pose-detection`, `@tensorflow/tfjs`, `dotenv`, `openai`, `pg`, `zod`

Use Node 22 ou superior. Para TypeScript: `npm i -D typescript tsx @types/node`.

## Verificação

**O que foi verificado:** Os exemplos em JavaScript foram executados no Node 22 (isolados ou na sequência de cada seção): matemática, tensores e treino de redes com TensorFlow.js (classificação e regressão), rede neural do zero, tokenização e atenção, embeddings e busca por similaridade.

**O que não foi verificado:** Trechos que exigem navegador (câmera, canvas, modelos de visão), um servidor PostgreSQL, Ollama/OpenRouter ou chaves de API.
