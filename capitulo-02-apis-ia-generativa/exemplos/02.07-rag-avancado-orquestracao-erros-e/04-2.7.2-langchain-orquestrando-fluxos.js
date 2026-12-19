import { z } from 'zod';

const Analise = z.object({
  sentimento: z.enum(['positivo', 'neutro', 'negativo']),
  urgencia: z.number().int().min(1).max(5),
  resumo: z.string(),
});

const analisador = ChatPromptTemplate.fromMessages([
  ['system', 'Analise a mensagem do cliente.'], ['human', '{msg}'],
]).pipe(modelo.withStructuredOutput(Analise));

console.log(await analisador.invoke({ msg: 'Meu pedido não chegou e já é a terceira vez!' }));
