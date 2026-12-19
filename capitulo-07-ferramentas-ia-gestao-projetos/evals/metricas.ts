// evals/metricas.ts
export function precisaoCobertura<T>(esperados: T[], obtidos: T[], igual: (a: T, b: T) => boolean) {
  const acertos = obtidos.filter(o => esperados.some(e => igual(o, e))).length;
  const encontrados = esperados.filter(e => obtidos.some(o => igual(o, e))).length;
  return { precisao: obtidos.length ? +(acertos / obtidos.length).toFixed(3) : 1, cobertura: esperados.length ? +(encontrados / esperados.length).toFixed(3) : 1, invencionices: obtidos.length - acertos };
}
