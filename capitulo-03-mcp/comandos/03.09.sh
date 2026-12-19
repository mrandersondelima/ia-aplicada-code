# Comandos de exemplo do livro (seção 3.9).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 3.9.1 Pré-requisitos do ambiente
mkdir helpdesk-mcp && cd helpdesk-mcp
npm init -y
npm pkg set type=module
npm install @modelcontextprotocol/server @modelcontextprotocol/client @modelcontextprotocol/express @modelcontextprotocol/node express zod tsx
mkdir -p src/ferramentas src/servicos test web

# --- 3.9.5 Passo 4: servir por HTTP com autenticação e limite de taxa
npx tsx src/http.ts &
curl -i -X POST http://127.0.0.1:3000/mcp -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
curl -s -X POST http://127.0.0.1:3000/mcp -H 'Authorization: Bearer token-ana' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# --- 3.9.6 Passo 5: testes automatizados
node --import tsx --test test/helpdesk.test.ts
