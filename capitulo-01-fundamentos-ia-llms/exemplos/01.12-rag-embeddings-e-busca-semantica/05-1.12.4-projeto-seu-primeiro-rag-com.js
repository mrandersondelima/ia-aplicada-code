import 'dotenv/config';
import pg from 'pg';
import OpenAI from 'openai';

const openai = new OpenAI();
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

const pergunta = process.argv.slice(2).join(' ');

// 1. embedding da pergunta
const { data } = await openai.embeddings.create({
  model: 'text-embedding-3-small', input: pergunta,
});

// 2. busca dos 4 trechos mais próximos (cosseno)
const { rows } = await db.query(
  `SELECT fonte, conteudo, 1 - (embedding <=> $1) AS similaridade
     FROM trechos
    ORDER BY embedding <=> $1
    LIMIT 4`,
  [JSON.stringify(data[0].embedding)]
);

// 3. prompt com contexto
const contexto = rows.map((r, i) => `[${i + 1}] (${r.fonte})\n${r.conteudo}`).join('\n\n');

const resposta = await openai.chat.completions.create({
  model: 'gpt-6-luna',                // use o modelo que preferir (Capítulo 2)
  temperature: 0.1,
  messages: [
    { role: 'system', content:
      'Responda usando SOMENTE o contexto fornecido. ' +
      'Cite as fontes como [1], [2]. Se a resposta não estiver no contexto, diga que não sabe.' },
    { role: 'user', content: `Contexto:\n${contexto}\n\nPergunta: ${pergunta}` },
  ],
});

console.log(resposta.choices[0].message.content);
console.log('\nFontes:', rows.map(r => `${r.fonte} (${r.similaridade.toFixed(2)})`).join(', '));
await db.end();
