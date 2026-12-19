export function numerosInventados(texto: string, evidencia: Record<string, number | string>) {
  const permitidos = new Set(Object.values(evidencia).map(v => String(v).replace('.', ',')).concat(Object.values(evidencia).map(String)));
  return [...texto.matchAll(/\d+(?:[.,]\d+)?/g)].map(m => m[0]).filter(n => !permitidos.has(n));
}
