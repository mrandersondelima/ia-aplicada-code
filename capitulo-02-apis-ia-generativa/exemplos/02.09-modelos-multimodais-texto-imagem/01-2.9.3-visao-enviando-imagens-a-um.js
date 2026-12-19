import fs from 'node:fs/promises';

const bytes = await fs.readFile('foto.jpg');
const dataUrl = `data:image/jpeg;base64,${bytes.toString('base64')}`;

const r = await openai.chat.completions.create({
  model: 'gpt-6-luna',                       // modelo com suporte a imagem
  messages: [{
    role: 'user',
    content: [
      { type: 'text', text: 'Descreva a imagem e liste os objetos visíveis.' },
      { type: 'image_url', image_url: { url: dataUrl, detail: 'auto' } },   // 'low' economiza tokens
    ],
  }],
});
console.log(r.choices[0].message.content);
