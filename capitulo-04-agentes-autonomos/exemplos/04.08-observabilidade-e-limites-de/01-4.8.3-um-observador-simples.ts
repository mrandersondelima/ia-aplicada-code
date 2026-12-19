export const mascarar = (s: string) => s
  .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[CPF]')
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[EMAIL]')
  .replace(/(Bearer\s+)[\w.-]+/gi, '$1[TOKEN]');
