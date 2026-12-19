// ocr.mjs
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import OpenAI from 'openai';
import { z } from 'zod';

const openai = new OpenAI();

const ItemSchema = z.object({
  descricao: z.string(), quantidade: z.number(), valor_unitario: z.number(), valor_total: z.number(),
});
const ReciboSchema = z.object({
  estabelecimento: z.string(),
  cnpj: z.string().nullable(),
  data: z.string().nullable(),           // AAAA-MM-DD
  itens: z.array(ItemSchema),
  total: z.number(),
  forma_pagamento: z.string().nullable(),
  legivel: z.boolean(),                  // o modelo admite quando a imagem está ruim
});

const jsonSchema = {
  type: 'object', additionalProperties: false,
  required: ['estabelecimento', 'cnpj', 'data', 'itens', 'total', 'forma_pagamento', 'legivel'],
  properties: {
    estabelecimento: { type: 'string' },
    cnpj: { type: ['string', 'null'] },
    data: { type: ['string', 'null'], description: 'AAAA-MM-DD' },
    itens: { type: 'array', items: { type: 'object', additionalProperties: false,
      required: ['descricao', 'quantidade', 'valor_unitario', 'valor_total'],
      properties: { descricao: { type: 'string' }, quantidade: { type: 'number' },
                    valor_unitario: { type: 'number' }, valor_total: { type: 'number' } } } },
    total: { type: 'number' },
    forma_pagamento: { type: ['string', 'null'] },
    legivel: { type: 'boolean' },
  },
};

export async function lerRecibo(caminhoImagem) {
  const bytes = await fs.readFile(caminhoImagem);
  const mime = path.extname(caminhoImagem).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';

  const r = await openai.chat.completions.create({
    model: 'gpt-6-luna', temperature: 0,
    messages: [
      { role: 'system', content:
        'Você extrai dados de recibos brasileiros. Copie valores exatamente como impressos; ' +
        'use null quando o campo não existir ou não for legível; nunca invente. Valores em reais, com ponto decimal.' },
      { role: 'user', content: [
        { type: 'text', text: 'Extraia os dados do recibo.' },
        { type: 'image_url', image_url: { url: `data:${mime};base64,${bytes.toString('base64')}`, detail: 'high' } },
      ] },
    ],
    response_format: { type: 'json_schema', json_schema: { name: 'recibo', strict: true, schema: jsonSchema } },
  });

  const recibo = ReciboSchema.parse(JSON.parse(r.choices[0].message.content));
  return { recibo, avisos: validarRecibo(recibo) };
}

// Validação cruzada em código: pega erros de leitura que o modelo não percebe
export function validarRecibo(r) {
  const avisos = [];
  const arred = n => Math.round(n * 100) / 100;

  for (const [i, it] of r.itens.entries())
    if (Math.abs(arred(it.quantidade * it.valor_unitario) - it.valor_total) > 0.02)
      avisos.push(`item ${i + 1} (${it.descricao}): quantidade × unitário ≠ total`);

  const soma = arred(r.itens.reduce((s, it) => s + it.valor_total, 0));
  if (Math.abs(soma - r.total) > 0.05)
    avisos.push(`soma dos itens (${soma}) difere do total (${r.total}); pode haver desconto, taxa ou erro de leitura`);

  if (r.cnpj && !cnpjValido(r.cnpj)) avisos.push('CNPJ com dígitos verificadores inválidos');
  if (!r.legivel) avisos.push('modelo informou imagem pouco legível');
  return avisos;
}

function cnpjValido(cnpj) {
  const n = cnpj.replace(/\D/g, '');
  if (n.length !== 14 || /^(\d)\1+$/.test(n)) return false;
  const dv = base => {
    let soma = 0, peso = base.length - 7;
    for (const d of base) { soma += Number(d) * peso--; if (peso < 2) peso = 9; }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return dv(n.slice(0, 12)) === Number(n[12]) && dv(n.slice(0, 13)) === Number(n[13]);
}
