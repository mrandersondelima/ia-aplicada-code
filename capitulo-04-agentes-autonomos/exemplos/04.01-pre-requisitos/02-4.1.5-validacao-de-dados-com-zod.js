import * as z from 'zod/v4';
const Args = z.object({ cidade: z.string().min(2) });
const r = Args.safeParse(chamada.args);
if (!r.success) return `Argumentos inválidos: ${r.error.message}`;   // devolva ao modelo para ele corrigir
