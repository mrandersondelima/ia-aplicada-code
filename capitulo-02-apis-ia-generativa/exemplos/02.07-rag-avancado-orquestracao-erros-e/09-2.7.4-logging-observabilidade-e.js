import pino from 'pino';                       // npm i pino
import { randomUUID } from 'node:crypto';

const log = pino({ level: 'info', redact: ['req.headers.authorization'] });

export async function gerarComLog(provedor, args, ctx = {}) {
  const id = ctx.requestId ?? randomUUID();
  const t0 = performance.now();
  try {
    const r = await gerar(provedor, args);
    log.info({
      evento: 'llm.ok', id, provedor, modelo: args.modelo, promptVersao: ctx.promptVersao,
      tokens: r.uso, custo: calcularCusto(args.modelo, r.uso),
      ms: Math.round(performance.now() - t0),
    });
    return r;
  } catch (e) {
    log.error({ evento: 'llm.erro', id, provedor, modelo: args.modelo, status: e.status, msg: e.message,
                ms: Math.round(performance.now() - t0) });
    throw e;
  }
}
