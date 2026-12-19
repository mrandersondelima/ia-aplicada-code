// src/auth.mjs
import jwt from 'jsonwebtoken';
import { config } from './config.mjs';

export function exigirLogin(req, res, next) {
  const cab = req.headers.authorization ?? '';
  const token = cab.startsWith('Bearer ') ? cab.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'token ausente' });
  try {
    req.usuario = jwt.verify(token, config.JWT_SECRET);   // { sub, papel, ... }
    next();
  } catch {
    res.status(401).json({ erro: 'token inválido ou expirado' });
  }
}

export const assinar = (usuario) =>
  jwt.sign({ sub: usuario.id, papel: usuario.papel }, config.JWT_SECRET, { expiresIn: '1h' });
