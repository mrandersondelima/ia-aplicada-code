// Exemplo: validar dados externos com zod
import { z } from 'zod';

const Pergunta = z.object({
  texto: z.string().min(3).max(2000),
  topK: z.number().int().min(1).max(20).default(5)
});
type Pergunta = z.infer<typeof Pergunta>;

export function lerPergunta(entrada: unknown): Pergunta {
  return Pergunta.parse(entrada); // lança erro se inválido
}
