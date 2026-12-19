// packages/api/src/app.ts
import Fastify from 'fastify';
import { z } from 'zod';
import { ingerir, responder, type ArmazemVetorial, type Embedder, type ModeloDeLinguagem, type Precos } from '@baseviva/core';
import type { ChavesDeApi, LimitadorDeTaxa, UsoEmMemoria } from './seguranca.js';

export interface DepsApi {
  armazem: ArmazemVetorial; embedder: Embedder; modelo: ModeloDeLinguagem; precos: Precos;
  chaves: ChavesDeApi; limitador: LimitadorDeTaxa; uso: UsoEmMemoria; limitePerguntasMes: number;
}

declare module 'fastify' { interface FastifyRequest { tenantId?: string } }

const NovoDocumento = z.object({ titulo: z.string().trim().min(1).max(200), texto: z.string().min(1).max(2_000_000) });
const Pergunta = z.object({ pergunta: z.string().trim().min(3).max(2000), k: z.number().int().min(1).max(20).default(5) });
const IdDocumento = z.object({ id: z.string().uuid() });

export function criarApp(deps: DepsApi) {
  const app = Fastify({ logger: false, bodyLimit: 3 * 1024 * 1024 });

  app.setErrorHandler((erro, _req, reply) => {
    if (erro instanceof z.ZodError) {
      return reply.status(400).send({
        tipo: 'validacao', titulo: 'Requisição inválida',
        detalhes: erro.issues.map(i => ({ campo: i.path.join('.'), mensagem: i.message }))
      });
    }
    const status = (erro as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) return reply.status(500).send({ tipo: 'erro_interno', titulo: 'Erro interno' }); // sem detalhes
    return reply.status(status).send({ tipo: 'erro', titulo: (erro as Error).message });
  });

  app.get('/healthz', async () => ({ ok: true }));

  app.addHook('preHandler', async (req, reply) => {
    if (req.url === '/healthz') return;
    const chave = req.headers['x-api-key'];
    if (typeof chave !== 'string' || chave.length === 0) {
      return reply.status(401).send({ tipo: 'nao_autenticado', titulo: 'Chave de API ausente' });
    }
    const r = await deps.chaves.resolver(chave);
    if (!r) return reply.status(401).send({ tipo: 'nao_autenticado', titulo: 'Chave de API inválida' });
    const taxa = deps.limitador.tentar(r.tenantId);
    if (!taxa.permitido) {
      return reply.header('retry-after', String(taxa.reTentarEmSeg)).status(429)
        .send({ tipo: 'limite_de_taxa', titulo: 'Muitas requisições', reTentarEmSeg: taxa.reTentarEmSeg });
    }
    req.tenantId = r.tenantId; // a identidade vem da credencial, nunca do corpo
  });

  app.post('/v1/documents', async (req, reply) => {
    const corpo = NovoDocumento.parse(req.body);
    const r = await ingerir({ armazem: deps.armazem, embedder: deps.embedder }, { tenantId: req.tenantId!, ...corpo });
    return reply.status(r.duplicado ? 200 : 201).send({ id: r.documentoId, trechos: r.trechos, duplicado: r.duplicado });
  });

  app.get('/v1/documents', async req => {
    const docs = await deps.armazem.listarDocumentos(req.tenantId!);
    return { documentos: docs.map(d => ({ id: d.id, titulo: d.titulo })) };
  });

  app.delete('/v1/documents/:id', async (req, reply) => {
    const { id } = IdDocumento.parse(req.params);
    const removidos = await deps.armazem.removerDocumento(req.tenantId!, id);
    return removidos === 0 ? reply.status(404).send({ tipo: 'nao_encontrado', titulo: 'Documento não encontrado' }) : reply.status(204).send();
  });

  app.post('/v1/ask', async (req, reply) => {
    const { pergunta, k } = Pergunta.parse(req.body);
    const tenantId = req.tenantId!;
    if (deps.uso.resumo(tenantId).perguntas >= deps.limitePerguntasMes) {
      return reply.status(429).send({ tipo: 'limite_do_plano', titulo: 'Limite mensal de perguntas atingido' });
    }
    const r = await responder({ armazem: deps.armazem, embedder: deps.embedder, modelo: deps.modelo, precos: deps.precos }, tenantId, pergunta, { k });
    deps.uso.registrar(tenantId, r.custoUsd);
    return { resposta: r.texto, abstencao: r.abstencao, citacoes: r.citacoes, uso: r.uso, custoUsd: r.custoUsd };
  });

  app.get('/v1/usage', async req => deps.uso.resumo(req.tenantId!));

  return app;
}
