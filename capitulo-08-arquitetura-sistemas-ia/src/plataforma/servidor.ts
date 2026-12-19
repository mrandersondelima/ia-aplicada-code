// src/plataforma/servidor.ts
import http from 'node:http';

let pronto = false, encerrando = false, emVoo = 0;

export function iniciar(tratar: (req: http.IncomingMessage, res: http.ServerResponse) => Promise<void>, porta = 8080) {
  const servidor = http.createServer(async (req, res) => {
    if (req.url === '/healthz') { res.writeHead(200).end('ok'); return; }                                   // vivo: o processo responde
    if (req.url === '/readyz') { res.writeHead(pronto && !encerrando ? 200 : 503).end(); return; }       // pronto para receber tráfego
    emVoo++; res.on('close', () => { emVoo--; });
    try { await tratar(req, res); } catch { if (!res.headersSent) res.writeHead(500, { 'content-type': 'application/json' }); res.end(JSON.stringify({ codigo: 'erro_interno', retentavel: true })); }
  });
  servidor.listen(porta, () => { pronto = true; });                                                         // só "pronto" depois de escutar (e de carregar a configuração)

  process.on('SIGTERM', () => {
    encerrando = true;                                                                                       // 1. /readyz passa a 503: sai da rota
    servidor.close(() => process.exit(0));                                                                   // 2. não aceita novas conexões; espera as em andamento
    servidor.closeIdleConnections?.();                                                                       //    (conexões ociosas não seguram o encerramento)
    setTimeout(() => process.exit(1), 65_000).unref();                                                       // 3. teto: menos que terminationGracePeriodSeconds
  });
  return { servidor, emVoo: () => emVoo };
}
