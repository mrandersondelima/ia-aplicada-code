const casos = [
  { entrada: 'Adorei o atendimento!', esperado: 'positivo' },
  { entrada: 'Péssimo, nunca mais compro', esperado: 'negativo' },
];
let acertos = 0;
for (const c of casos) {
  const resp = await classificar(c.entrada);   // sua chamada de API (Capítulo 2)
  if (resp.trim().toLowerCase() === c.esperado) acertos++;
}
console.log(`${acertos}/${casos.length}`);
