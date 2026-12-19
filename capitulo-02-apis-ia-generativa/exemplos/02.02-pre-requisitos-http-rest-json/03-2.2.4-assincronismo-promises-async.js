const esperar = ms => new Promise(r => setTimeout(r, ms));

async function tarefa(nome, ms) {
  await esperar(ms);
  return `${nome} pronto`;
}

// Sequencial: ~3s
console.time('seq');
await tarefa('a', 1000); await tarefa('b', 1000); await tarefa('c', 1000);
console.timeEnd('seq');

// Paralelo: ~1s (quando as tarefas são independentes)
console.time('par');
const r = await Promise.all([tarefa('a', 1000), tarefa('b', 1000), tarefa('c', 1000)]);
console.timeEnd('par');

// Paralelo tolerante a falhas: não aborta se uma falhar
const resultados = await Promise.allSettled([tarefa('a', 100), Promise.reject(new Error('x'))]);
console.log(resultados.map(r => r.status));   // ['fulfilled', 'rejected']
