import Anthropic from '@anthropic-ai/sdk';

const MODELO = 'claude-haiku-4-5';     // confira o nome atual
const anthropic = new Anthropic();               // lê ANTHROPIC_API_KEY

const msg = await anthropic.messages.create({
  model: MODELO,
  max_tokens: 500,                               // OBRIGATÓRIO na Anthropic
  system: 'Você responde em português, de forma concisa.',   // system é um campo à parte
  messages: [{ role: 'user', content: 'O que é um token?' }],
});
console.log(msg.content[0].text);
console.log(msg.usage);   // { input_tokens, output_tokens }
