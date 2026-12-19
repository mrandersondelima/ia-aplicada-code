// src/rotas/ia.mjs
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { exigirLogin } from '../auth.mjs';

export function rotasIA({ servicoIA }) {
  const r = Router();
  r.use(exigirLogin);
  r.use(rateLimit({
    windowMs: 60_000, limit: 10,                         // 10 chamadas/min por usuário
    keyGenerator: req => req.usuario.sub,
    message: { erro: 'muitas requisições, tente em instantes' },
  }));

  r.post('/tickets/:id/analise', async (req, res, next) => {
    try {
      const id = z.coerce.number().int().positive().parse(req.params.id);
      res.json(await servicoIA.analisar(id, req.usuario));
    } catch (e) { next(e); }
  });
  return r;
}
