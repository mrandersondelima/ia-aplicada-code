const saida = document.querySelector('#resposta')!;
await perguntar('Resuma o pedido', t => { saida.textContent = t; });   // textContent: nunca innerHTML com saída do modelo
