// packages/core/src/config.ts
import { z } from 'zod';

const Esquema = z.object({
  MODEL_API_KEY: z.string().min(1).optional(),   // opcional: testes usam modelo falso
  MODEL_NAME: z.string().default('modelo-padrao'),
  EMBEDDING_MODEL: z.string().default('embedding-padrao'),
  DATABASE_URL: z.string().url().optional(),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info')
});
export type Config = z.infer<typeof Esquema>;

export function carregarConfig(env: Record<string, string | undefined> = process.env): Config {
  const r = Esquema.safeParse(env);
  if (!r.success) {
    // Nunca imprima valores: só os nomes dos campos inválidos
    const campos = r.error.issues.map(i => i.path.join('.')).join(', ');
    throw new Error(`Configuração inválida: ${campos}`);
  }
  return r.data;
}
