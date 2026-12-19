import * as z from 'zod/v4';

const entrada = z.object({
  email: z.string().describe('E-mail do cliente'),
  limite: z.number().int().min(1).max(50).optional()
});

entrada.parse({ email: 'a@b.com' });        // ok
entrada.safeParse({ limite: 3 }).success;   // false: falta email
