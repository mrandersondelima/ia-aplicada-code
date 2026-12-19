import OpenAI from 'openai';

const cliente = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

async function perguntar(modelo, pergunta) {
  const r = await cliente.chat.completions.create({
    model: modelo,
    messages: [{ role: 'user', content: pergunta }],
  });
  return r.choices[0].message.content;
}

// Mesma pergunta, modelos diferentes (confira os nomes atuais no catálogo do site)
const modelos = ['openai/gpt-6-luna', 'anthropic/claude-haiku-4.5', 'meta-llama/llama-3.1-8b-instruct'];
for (const m of modelos) {
  console.log(`--- ${m}\n`, await perguntar(m, 'Explique closures em 2 frases.'));
}
