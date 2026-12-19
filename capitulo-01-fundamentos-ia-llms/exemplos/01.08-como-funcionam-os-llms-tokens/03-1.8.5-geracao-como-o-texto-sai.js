// Pseudocódigo do laço de geração
let tokens = tokenizar(prompt);
while (tokens.length < limite) {
  const probs = modelo(tokens);          // distribuição do próximo token
  const proximo = amostrar(probs);       // escolher um
  if (proximo === FIM) break;
  tokens.push(proximo);
}
