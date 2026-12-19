import 'dotenv/config';
import OpenAI from 'openai';

const MODELO = 'gpt-6-luna';           // confira o nome atual na documentação
const openai = new OpenAI();             // lê OPENAI_API_KEY

const r = await openai.chat.completions.create({
  model: MODELO,
  messages: [
    { role: 'system', content: 'Você responde em português, de forma concisa.' },
    { role: 'user', content: 'O que é um token?' },
  ],
});
console.log(r.choices[0].message.content);
console.log(r.usage);    // { prompt_tokens, completion_tokens, total_tokens }
