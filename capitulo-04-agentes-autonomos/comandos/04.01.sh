# Comandos de exemplo do livro (seção 4.1).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 4.1.7 Preparando o projeto
mkdir agentes && cd agentes
npm init -y && npm pkg set type=module
npm install zod tsx @anthropic-ai/sdk
mkdir src test
