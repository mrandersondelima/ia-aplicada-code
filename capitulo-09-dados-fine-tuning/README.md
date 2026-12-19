# Capítulo 9 — Processamento de Dados e Fine-Tuning de Modelos

Código do livro *Engenharia de IA Aplicada*, capítulo 9.

## Como está organizado

- Arquivos com caminho indicado no livro (por exemplo `src/llm.ts`) estão nesse mesmo caminho. **Cada capítulo é um projeto cumulativo**: arquivos de seções posteriores usam os das anteriores.
- `exemplos/<seção>/`: trechos do livro sem caminho próprio, numerados na ordem em que aparecem. Muitos são continuações de trechos anteriores da mesma seção e não rodam sozinhos.
- `comandos/NN.KK.sh`: comandos de terminal da seção. São para executar **passo a passo**, não como um script único.
- Arquivos com sufixo `_2`, `_3`: segunda e terceira versões de um mesmo caminho, que o livro evolui ao longo do capítulo; o livro reapresenta o mesmo arquivo em outra seção, geralmente evoluído; leia o texto da seção para escolher a versão que você quer.
- `test/` (ou `*.test.ts` ao lado do código): testes. Alguns foram **acrescentados na verificação do código** e não aparecem no livro; os que aparecem no livro estão onde o texto indica.

## Dependências (detectadas nos `import`)

`@google/genai`, `openai`, `zod`

Use Node 22 ou superior. Para TypeScript: `npm i -D typescript tsx @types/node`.

## Verificação

**O que foi verificado:** Compila em TypeScript estrito; 11 testes passam (gradiente, custo de treino, memória de LoRA, quantização, Wilson, McNemar, bootstrap, F1, PSI, gate de promoção, kappa, PII, divisão por grupo). Ajustado o uso do enum `AdapterSize` do SDK `@google/genai`.

**O que não foi verificado:** Treino de LoRA (precisa de GPU; `treinar_lora.py`), jobs de fine-tuning nos provedores e chamadas a modelos.
