// Node 18+ tem fetch nativo
const resposta = await fetch('https://httpbin.org/post', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ olá: 'mundo' }),
});

if (!resposta.ok) {
  throw new Error(`HTTP ${resposta.status}: ${await resposta.text()}`);
}
const dados = await resposta.json();
console.log(dados.json);   // { olá: 'mundo' }
