# Comandos de exemplo do livro (seção 1.12).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 1.12.4 Projeto: seu primeiro RAG com JavaScript e Postgres
docker run -d --name pg-rag -e POSTGRES_PASSWORD=senha -p 5432:5432 pgvector/pgvector:pg16
mkdir rag-js && cd rag-js && npm init -y
npm install pg openai dotenv
