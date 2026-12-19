import * as z from 'zod/v4';

server.registerPrompt(
  'resumir-chamado',
  {
    title: 'Resumir chamado',
    description: 'Resume um chamado de suporte em 3 linhas.',
    argsSchema: z.object({ texto: z.string().describe('Conteúdo do chamado') })
  },
  ({ texto }) => ({
    messages: [{ role: 'user', content: { type: 'text', text: `Resuma em 3 linhas:\n\n${texto}` } }]
  })
);
