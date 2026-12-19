export const verificadorResposta = (trechosValidos: string[]): import('./reflexao.js').Verificador => texto => {
  const problemas: string[] = [];
  if (!trechosValidos.some(t => texto.includes(`[${t}]`))) problemas.push('Não cita nenhum trecho de política válido');
  if (/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(texto)) problemas.push('Contém algo que parece um CPF');
  if (texto.split(/\s+/).length > 120) problemas.push('Mais de 120 palavras');
  if (/\bgarant(o|imos|ido)\b.*\b(prazo|entrega|reembolso)\b/i.test(texto)) problemas.push('Promete prazo ou reembolso sem confirmação');
  return { ok: problemas.length === 0, problemas };
};
