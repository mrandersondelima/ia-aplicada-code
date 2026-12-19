// src/dados/pii.ts
const soDigitos = (s: string) => s.replace(/\D/g, '');

export function cpfValido(cpf: string): boolean {
  const d = soDigitos(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const dv = (base: string, pesoInicial: number) => {
    let s = 0; for (let i = 0; i < base.length; i++) s += Number(base[i]) * (pesoInicial - i);
    const r = s % 11; return r < 2 ? 0 : 11 - r;
  };
  return dv(d.slice(0, 9), 10) === Number(d[9]) && dv(d.slice(0, 10), 11) === Number(d[10]);
}

export function luhnValido(numero: string): boolean {
  const d = soDigitos(numero);
  if (d.length < 13 || d.length > 19) return false;
  let soma = 0, dobrar = false;
  for (let i = d.length - 1; i >= 0; i--) { let n = Number(d[i]); if (dobrar) { n *= 2; if (n > 9) n -= 9; } soma += n; dobrar = !dobrar; }
  return soma % 10 === 0;
}

export interface ContagemPII { cpf: number; cartao: number; email: number; telefone: number }

export function mascararPII(texto: string): { texto: string; contagem: ContagemPII } {
  const c: ContagemPII = { cpf: 0, cartao: 0, email: 0, telefone: 0 };
  let t = texto.replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, m => (cpfValido(m) ? (c.cpf++, '<CPF>') : m));
  t = t.replace(/\b(?:\d[ -]?){13,19}\b/g, m => (luhnValido(m) ? (c.cartao++, '<CARTAO>') : m));
  t = t.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, () => (c.email++, '<EMAIL>'));
  t = t.replace(/(?<!\d)(?:\+?55\s?)?\(?\d{2}\)?\s?9?\d{4}-?\d{4}(?!\d)/g, () => (c.telefone++, '<TELEFONE>'));
  return { texto: t, contagem: c };
}
