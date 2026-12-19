import { createMcpExpressApp, requireBearerAuth } from '@modelcontextprotocol/express';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createMcpHandler, OAuthError, OAuthErrorCode } from '@modelcontextprotocol/server';
// getOAuthProtectedResourceMetadataUrl e mcpAuthMetadataRouter: veja a página serving/authorization do SDK

const mcpServerUrl = new URL('https://mcp.suaempresa.com/mcp');

async function verifyAccessToken(token: string) {
  // 1) valide assinatura/introspecção com seu provedor de identidade
  // 2) rejeite expirado ou audiência errada:
  //    throw new OAuthError(OAuthErrorCode.InvalidToken, 'token inválido');
  return {
    token,
    clientId: 'id-do-usuario-ou-cliente',
    scopes: ['mcp', 'crm:read'],
    expiresAt: Math.floor(Date.now() / 1000) + 3600,  // sempre defina; sem isso o servidor devolve 401
    resource: mcpServerUrl                             // vem da claim aud ou da introspecção
  };
}

const auth = requireBearerAuth({
  verifier: { verifyAccessToken },
  requiredScopes: ['mcp'],
  resourceMetadataUrl: getOAuthProtectedResourceMetadataUrl(mcpServerUrl),
  expectedResource: mcpServerUrl     // só aceita tokens emitidos para ESTE servidor
});

const app = createMcpExpressApp({ host: '0.0.0.0', allowedHosts: ['mcp.suaempresa.com'] });
const node = toNodeHandler(createMcpHandler(criarServidorCrm));
app.all('/mcp', auth, (req, res) => void node(req, res, req.body));
