// src/app.mjs
import express from 'express';
import { ZodError } from 'zod';
import { rotasIA } from './rotas/ia.mjs';

export function createApp({ servicoIA }) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));        // limite de corpo
  app.get('/saude', (req, res) => res.json({ ok: true }));
  app.use('/v1', rotasIA({ servicoIA }));            // versionamento por prefixo

  app.use((e, req, res, next) => {                   // tratamento de erros centralizado
    if (e instanceof ZodError) return res.status(400).json({ erro: 'entrada inválida', detalhes: e.issues });
    const status = e.status ?? 500;
    res.status(status).json({ erro: status === 500 ? 'erro interno' : e.message });   // não vaze detalhes
  });
  return app;
}
