// src/comandos.ts
import * as z from 'zod/v4';

const Ambiente = z.enum(['dev', 'staging', 'prod']);
const Nome = z.string().regex(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/);

export const Comando = z.discriminatedUnion('acao', [
  z.object({ acao: z.literal('deploy'),      app: Nome, versao: z.string().regex(/^[\w.-]{1,64}$/), ambiente: Ambiente }),
  z.object({ acao: z.literal('scale'),       app: Nome, replicas: z.number().int().min(0).max(50), ambiente: Ambiente }),
  z.object({ acao: z.literal('rollback'),    app: Nome, ambiente: Ambiente }),
  z.object({ acao: z.literal('investigar'),  app: Nome, ambiente: Ambiente, pergunta: z.string().max(500) })
]);
export type ComandoT = z.infer<typeof Comando>;

/** Comando literal: /ops scale api 5 staging */
export function interpretarLiteral(texto: string): ComandoT {
  const [acao, ...r] = texto.trim().split(/\s+/);
  const bruto =
    acao === 'deploy'   ? { acao, app: r[0], versao: r[1], ambiente: r[2] } :
    acao === 'scale'    ? { acao, app: r[0], replicas: Number(r[1]), ambiente: r[2] } :
    acao === 'rollback' ? { acao, app: r[0], ambiente: r[1] } :
    acao === 'investigar' ? { acao, app: r[0], ambiente: r[1], pergunta: r.slice(2).join(' ') } : null;
  return Comando.parse(bruto);
}
