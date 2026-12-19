// A API nativa
const r = await fetch('http://localhost:11434/api/chat', {
  method: 'POST',
  body: JSON.stringify({
    model: 'llama3.2',
    stream: false,
    messages: [{ role: 'user', content: 'Quem inventou o Teste de Turing?' }],
  }),
});
console.log((await r.json()).message.content);

// Ou a API compatível com OpenAI: troque só a baseURL
import OpenAI from 'openai';
const local = new OpenAI({ baseURL: 'http://localhost:11434/v1', apiKey: 'ollama' });
const r2 = await local.chat.completions.create({
  model: 'llama3.2',
  messages: [{ role: 'user', content: 'Olá!' }],
});
