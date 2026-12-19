// src/operacao/segredos.ts
/** Varredura simples de segredos comuns. Não substitui ferramentas dedicadas, mas pega o básico antes do treino. */
const PADROES: [string, RegExp][] = [
  ['chave tipo sk-', /\bsk-[A-Za-z0-9_-]{20,}\b/],
  ['chave de acesso de nuvem (AKIA...)', /\bAKIA[0-9A-Z]{16}\b/],
  ['chave privada', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['token JWT', /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/],
  ['senha em atribuição', /\b(?:senha|password|passwd|secret|token)\s*[:=]\s*\S{6,}/i]
];

export function varrerSegredos(texto: string): string[] {
  return PADROES.filter(([, re]) => re.test(texto)).map(([nome]) => nome);
}

/** Devolve os índices dos exemplos (objetos com `messages`) que contêm segredos, para revisão ou descarte. */
export function examesComSegredos(exemplos: { messages: { content: string }[] }[]): { indice: number; achados: string[] }[] {
  return exemplos
    .map((e, indice) => ({ indice, achados: [...new Set(e.messages.flatMap(m => varrerSegredos(m.content)))] }))
    .filter(x => x.achados.length > 0);
}
