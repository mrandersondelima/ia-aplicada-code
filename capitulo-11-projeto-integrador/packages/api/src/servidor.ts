// packages/api/src/servidor.ts
import { criarApp } from './app.js';
// ... monte as dependências (armazem pg, provedores reais, chaves do banco) ...
const app = criarApp(deps);
await app.listen({ port: cfg.PORT, host: '0.0.0.0' });
// Encerramento limpo: app.close() em SIGTERM, para não perder requisições em andamento.
process.on('SIGTERM', () => { void app.close(); });
