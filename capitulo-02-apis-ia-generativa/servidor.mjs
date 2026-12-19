// servidor.mjs
import express from 'express';

const app = express();
app.use(express.json());               // lê corpo JSON

app.get('/saude', (req, res) => res.json({ ok: true }));

app.post('/somar', (req, res) => {
  const { a, b } = req.body;
  if (typeof a !== 'number' || typeof b !== 'number')
    return res.status(400).json({ erro: 'a e b devem ser números' });
  res.json({ resultado: a + b });
});

app.listen(3000, () => console.log('http://localhost:3000'));
