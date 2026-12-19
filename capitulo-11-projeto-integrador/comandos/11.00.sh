# Comandos de exemplo do livro (seção 11.0).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 11.0.4 Estrutura do repositório (monorepo)
mkdir baseviva && cd baseviva
git init
npm init -y            # depois edite o package.json como acima
mkdir -p packages/core/src packages/cli/src packages/api/src packages/mcp/src packages/agent/src docs/adr
npm install            # instala e liga os workspaces

# --- 11.0.7 Contêineres e banco de dados local
docker compose up -d db        # sobe o banco em segundo plano
docker compose ps              # confere
docker compose logs db         # logs
docker compose down            # desliga (os dados ficam no volume)
