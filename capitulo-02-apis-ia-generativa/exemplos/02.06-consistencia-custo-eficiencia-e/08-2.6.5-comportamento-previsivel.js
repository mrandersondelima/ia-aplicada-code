import { z } from 'zod';
const Pedido = z.object({
  itens: z.array(z.object({ produto: z.string().min(1), quantidade: z.number().int().positive() })),
});
const parsed = Pedido.safeParse(JSON.parse(texto));
if (!parsed.success) { /* repetir com o erro como feedback, ou falhar de forma controlada */ }
