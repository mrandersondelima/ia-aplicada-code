# Engenharia de IA Aplicada — Códigos do livro

Todos os exemplos de código do livro, separados por capítulo para você não precisar copiá-los. Os trechos continuam no livro; este repositório só poupa a digitação.

## Estrutura

| Capítulo | Pasta |
|---|---|
| 1. Fundamentos de IA e LLMs para Programadores | [`capitulo-01-fundamentos-ia-llms`](capitulo-01-fundamentos-ia-llms/) |
| 2. APIs de IA Generativa e Prompt Engineering | [`capitulo-02-apis-ia-generativa`](capitulo-02-apis-ia-generativa/) |
| 3. MCP (Model Context Protocol) | [`capitulo-03-mcp`](capitulo-03-mcp/) |
| 4. Criação de Agentes Autônomos | [`capitulo-04-agentes-autonomos`](capitulo-04-agentes-autonomos/) |
| 5. Ferramentas de IA para UX & UI | [`capitulo-05-ferramentas-ia-ux-ui`](capitulo-05-ferramentas-ia-ux-ui/) |
| 6. Ferramentas de IA para DevOps | [`capitulo-06-ferramentas-ia-devops`](capitulo-06-ferramentas-ia-devops/) |
| 7. Ferramentas de IA para Gestão de Projetos | [`capitulo-07-ferramentas-ia-gestao-projetos`](capitulo-07-ferramentas-ia-gestao-projetos/) |
| 8. Arquitetura de Sistemas com IA | [`capitulo-08-arquitetura-sistemas-ia`](capitulo-08-arquitetura-sistemas-ia/) |
| 9. Processamento de Dados e Fine-Tuning de Modelos | [`capitulo-09-dados-fine-tuning`](capitulo-09-dados-fine-tuning/) |
| 10. Segurança e Governança em IA | [`capitulo-10-seguranca-governanca`](capitulo-10-seguranca-governanca/) |
| 11. Projeto Integrador (Capstone) | [`capitulo-11-projeto-integrador`](capitulo-11-projeto-integrador/) |
| 12. Carreira e Entrevistas para Engenheiros de IA Aplicada | [`capitulo-12-carreira-entrevistas`](capitulo-12-carreira-entrevistas/) |

**Cada capítulo é um projeto cumulativo.** Os arquivos criados nas primeiras seções (por exemplo `src/llm.ts` no Capítulo 4) são usados pelas seções seguintes. Por isso a organização é por capítulo e não por seção. Os Capítulos 5 e 6 reaproveitam arquivos do Capítulo 4 (veja o README de cada um).

Em cada capítulo:
- caminhos como `src/...` seguem exatamente o cabeçalho de caminho que aparece no bloco de código do livro;
- `exemplos/` guarda trechos sem caminho, e `comandos/` guarda os comandos de terminal.

## Como os códigos foram verificados

Antes desta publicação todo o código foi extraído do livro e verificado em um ambiente com Node 22 e Python 3.13, com os SDKs reais instalados. **Foi executado:** verificação de tipos em TypeScript estrito (capítulos 3 a 12), carga de todos os módulos, os testes que o próprio livro traz, e testes automatizados novos para a lógica determinística (datas, estatística, custo, justiça, RAG, política de aprovação, etc.). Também foram checados YAML, JSON, shell, SQL, HCL e Python quanto à sintaxe. O resumo por capítulo está no README de cada pasta.

**Não foi executado** (precisa de contas, chaves, hardware ou infraestrutura que o ambiente de verificação não tinha): chamadas reais a APIs de IA, treino em GPU, Kubernetes, Terraform e provedores de nuvem, Docker, Argo CD, CI, PostgreSQL com pgvector, e testes de ponta a ponta em navegador (Playwright). Rode essas partes primeiro em ambiente de desenvolvimento, com limite de gasto.

A verificação encontrou e corrigiu erros nos próprios exemplos (importações ausentes, tipos, o cálculo de `resolverPrazo` e do ponto de equilíbrio, YAML do GitHub Actions inválido, entre outros). **Os trechos do livro e este repositório foram atualizados juntos.**

## Observações

- Os testes marcados como "dublê" usam implementações falsas (LLM, banco, CRM) para rodar sem rede.
- Nenhuma chave real faz parte do repositório. Copie `.env.example` para `.env` e preencha as suas; nunca versione o `.env`.
- Nomes de modelos, preços e APIs mudam; confira a documentação oficial dos provedores.
