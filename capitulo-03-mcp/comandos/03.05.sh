# Comandos de exemplo do livro (seção 3.5).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 3.5.2 Primeiro servidor (stdio)
mkdir calc && cd calc
npm init -y
npm pkg set type=module
npm install @modelcontextprotocol/server zod tsx
mkdir src

# --- 3.5.2 Primeiro servidor (stdio)
npx @modelcontextprotocol/inspector npx tsx src/index.ts

# --- 3.5.3 Servindo por HTTP com Express
npm install @modelcontextprotocol/server @modelcontextprotocol/express @modelcontextprotocol/node express

# --- 3.5.3 Servindo por HTTP com Express
curl -s -X POST http://127.0.0.1:3000/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
