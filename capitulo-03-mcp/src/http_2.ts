// src/http.ts
import { createMcpExpressApp, requireBearerAuth } from '@modelcontextprotocol/express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, OAuthError, OAuthErrorCode } from '@modelcontextprotocol/server';
import type { Request, Response, NextFunction } from 'express';
import { criarServidor } from './servidor.js';

const URL_MCP = new URL(process.env.MCP_PUBLIC_URL ?? 'http://127.0.0.1:3000/mcp');

// SOMENTE PARA ESTUDO: tokens de teste. Em produção: valide JWT/introspecção.
const tokensDeTeste: Record<string, { usuario: string; escopos: string[] }> = {
  'token-ana': { usuario: 'ana', escopos: ['mcp'] },
  'token-bruno': { usuario: 'bruno', escopos: ['mcp'] }
};

async function verifyAccessToken(token: string) {
  const t = tokensDeTeste[token];
  if (!t) throw new OAuthError(OAuthErrorCode.InvalidToken, 'token inválido');
  return { token, clientId: t.usuario, scopes: t.escopos, expiresAt: Math.floor(Date.now() / 1000) + 3600, resource: URL_MCP };
}

const auth = requireBearerAuth({
  verifier: { verifyAccessToken },
  requiredScopes: ['mcp'],
  expectedResource: URL_MCP
  // em produção, adicione resourceMetadataUrl e publique os metadados (ver seção 3.7)
});

const janelas = new Map<string, { inicio: number; n: number }>();
function limitar(maxPorMin: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const quem = (req as any).auth?.clientId ?? req.ip ?? 'anon';
    const agora = Date.now();
    const j = janelas.get(quem);
    if (!j || agora - j.inicio > 60_000) { janelas.set(quem, { inicio: agora, n: 1 }); return next(); }
    if (++j.n > maxPorMin) { res.set('Retry-After', '30'); return res.status(429).json({ error: 'Muitas requisições' }); }
    next();
  };
}

const app = createMcpExpressApp();
const node = toNodeHandler(createMcpHandler(criarServidor));
app.all('/mcp', auth, limitar(60), (req, res) => void node(req, res, req.body));
app.listen(3000, () => console.error(`helpdesk MCP em ${URL_MCP}`));
