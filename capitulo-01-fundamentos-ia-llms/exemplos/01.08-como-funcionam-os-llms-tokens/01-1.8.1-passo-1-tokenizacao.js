// Mini-BPE didático: uma etapa de fusão
function paresMaisFrequentes(tokens) {
  const cont = new Map();
  for (let i = 0; i < tokens.length - 1; i++) {
    const par = tokens[i] + '|' + tokens[i + 1];
    cont.set(par, (cont.get(par) ?? 0) + 1);
  }
  return [...cont.entries()].sort((a, b) => b[1] - a[1])[0];
}
paresMaisFrequentes([...'banana banana']);  // ['a|n', 4]
