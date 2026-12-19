// src/config.mjs
import 'dotenv/config';
import { z } from 'zod';

const Env = z.object({
  PORT: z.coerce.number().default(3000),
  JWT_SECRET: z.string().min(16),
  OPENAI_API_KEY: z.string().min(1),
  MODELO_PADRAO: z.string().default('gpt-6-luna'),
  LIMITE_DIARIO_USD: z.coerce.number().default(5),
});

export const config = Env.parse(process.env);   // falha cedo se faltar algo
