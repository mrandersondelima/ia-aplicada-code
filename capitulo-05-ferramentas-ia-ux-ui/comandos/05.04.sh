# Comandos de exemplo do livro (seção 5.4).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 5.4.2 Instalando e usando o Antigravity CLI
# baixe o instalador em antigravity.google/download (confira o comando atual do seu sistema)
cd meu-projeto && agy   # abre o modo interativo na pasta atual

# --- 5.4.5 Da ideia ao componente testável: o fluxo completo
mkdir loja-cafe && cd loja-cafe && git init && npm init -y
npm i -D typescript vite vitest jsdom
mkdir -p src/components src/styles && git add -A && git commit -m "base"
git checkout -b feat/cartao-produto

# --- 5.4.8 CLI em automação e CI
# exemplo ilustrativo (confira as opções na sua versão)
git diff origin/main... | agy -p "Revise este diff de front-end: acessibilidade, segurança e ausência de testes. Responda em lista curta."
