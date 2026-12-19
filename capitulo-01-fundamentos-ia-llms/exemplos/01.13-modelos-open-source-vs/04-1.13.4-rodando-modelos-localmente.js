const e = await fetch('http://localhost:11434/api/embed', {
  method: 'POST',
  body: JSON.stringify({ model: 'nomic-embed-text', input: ['texto 1', 'texto 2'] }),
});
const { embeddings } = await e.json();   // lembre: a dimensão muda (ex.: 768); ajuste o VECTOR(n)
