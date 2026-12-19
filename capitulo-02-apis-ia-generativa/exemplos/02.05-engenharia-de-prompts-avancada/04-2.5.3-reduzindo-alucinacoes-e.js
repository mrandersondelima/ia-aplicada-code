function citacoesValidas(resposta, nTrechos) {
  const usadas = [...resposta.matchAll(/\[(\d+)\]/g)].map(m => Number(m[1]));
  return usadas.length > 0 && usadas.every(n => n >= 1 && n <= nTrechos);
}
