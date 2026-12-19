// src/json.ts
export function extrairJson(texto: string): unknown {
  const ini = texto.search(/[\[{]/);
  if (ini < 0) throw new Error('sem JSON');
  const fecha = texto[ini] === '{' ? '}' : ']';
  const fim = texto.lastIndexOf(fecha);
  if (fim < ini) throw new Error('JSON incompleto');
  return JSON.parse(texto.slice(ini, fim + 1)); // lança SyntaxError se inválido
}
