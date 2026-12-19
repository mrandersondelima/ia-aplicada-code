# Comandos de exemplo do livro (seção 2.3).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 2.3.2 Preparando o projeto
mkdir apis-ia && cd apis-ia
npm init -y && npm pkg set type=module
npm install openai @anthropic-ai/sdk @google/genai @huggingface/inference dotenv
