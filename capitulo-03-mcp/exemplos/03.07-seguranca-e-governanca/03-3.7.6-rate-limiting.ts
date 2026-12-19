import type { Request, Response, NextFunction } from 'express';

const janelas = new Map<string, { inicio: number; n: number }>();

export function limitar(maxPorMin: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const quem = (req as any).auth?.clientId ?? req.ip ?? 'anon';
    const agora = Date.now();
    const j = janelas.get(quem);
    if (!j || agora - j.inicio > 60_000) {
      janelas.set(quem, { inicio: agora, n: 1 });
      return next();
    }
    if (++j.n > maxPorMin) {
      res.set('Retry-After', '30');
      return res.status(429).json({ error: 'Muitas requisições. Tente novamente em 30 s.' });
    }
next();
  };
}

// app.all('/mcp', auth, limitar(120), (req, res) => void node(req, res, req.body));
