import 'dotenv/config';
import fs from 'node:fs/promises';
import pg from 'pg';
import OpenAI from 'openai';

const openai = new OpenAI();                       // lê OPENAI_API_KEY
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

function dividir(texto, tam = 1000, sobra = 150) {  // em caracteres, para simplificar
  const pedacos = [];
  for (let i = 0; i < texto.length; i += tam - sobra) {
    pedacos.push(texto.slice(i, i + tam));
    if (i + tam >= texto.length) break;
  }
  return pedacos;
}

async function embed(textos) {
  const r = await openai.embeddings.create({ model: 'text-embedding-3-small', input: textos });
  return r.data.map(d => d.embedding);
}

const arquivos = process.argv.slice(2);              // node indexar.mjs docs/a.md docs/b.md
for (const arq of arquivos) {
  const texto = await fs.readFile(arq, 'utf8');
  const pedacos = dividir(texto);
  const vetores = await embed(pedacos);
  for (let i = 0; i < pedacos.length; i++) {
    await db.query(
      'INSERT INTO trechos (fonte, conteudo, embedding) VALUES ($1, $2, $3)',
      [arq, pedacos[i], JSON.stringify(vetores[i])]   // pgvector aceita '[0.1,0.2,...]'
    );
  }
  console.log(`${arq}: ${pedacos.length} trechos`);
}
await db.end();
