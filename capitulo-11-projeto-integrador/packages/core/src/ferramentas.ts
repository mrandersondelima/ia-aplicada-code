// packages/core/src/ferramentas.ts
import { z } from 'zod';
import { ingerir, responder, type ArmazemVetorial, type Embedder, type ModeloDeLinguagem, type Precos } from './rag/index.js';

export interface DepsFerramentas { armazem: ArmazemVetorial; embedder: Embedder; modelo: ModeloDeLinguagem; precos: Precos }

export interface DefFerramenta<E extends z.ZodTypeAny = z.ZodTypeAny> {
  nome: string;
  descricao: string;
  entrada: E;
  somenteLeitura: boolean;
  executar(tenantId: string, args: z.infer<E>): Promise<unknown>;
}

export function ferramentasBaseViva(deps: DepsFerramentas): DefFerramenta[] {
  const buscar: DefFerramenta = {
    nome: 'buscar_documentos',
    descricao: 'Busca trechos relevantes na base de conhecimento da empresa. Use antes de responder perguntas sobre políticas, produtos ou procedimentos.',
    entrada: z.object({ consulta: z.string().min(3).max(500), k: z.number().int().min(1).max(10).default(4) }),
    somenteLeitura: true,
    async executar(tenantId, { consulta, k }) {
      const [v] = await deps.embedder.embed([consulta]);
      const achados = await deps.armazem.buscar(tenantId, v!, k);
      return achados.map(a => ({ titulo: a.titulo, trecho: a.texto, similaridade: Number(a.score.toFixed(3)) }));
    }
  };
  const perguntar: DefFerramenta = {
    nome: 'perguntar',
    descricao: 'Responde a uma pergunta usando SOMENTE os documentos da empresa, com citações. Se não houver evidência, informa que não sabe.',
    entrada: z.object({ pergunta: z.string().min(3).max(2000) }),
    somenteLeitura: true,
    async executar(tenantId, { pergunta }) {
      const r = await responder({ ...deps }, tenantId, pergunta, { k: 5 });
      return { resposta: r.texto, abstencao: r.abstencao, citacoes: r.citacoes, custoUsd: r.custoUsd };
    }
  };
  const listar: DefFerramenta = {
    nome: 'listar_documentos',
    descricao: 'Lista os documentos indexados da empresa (identificador e título).',
    entrada: z.object({}),
    somenteLeitura: true,
    async executar(tenantId) { return deps.armazem.listarDocumentos(tenantId); }
  };
  const adicionar: DefFerramenta = {
    nome: 'adicionar_documento',
    descricao: 'Indexa um novo documento de texto. Ação que altera dados: só use quando o usuário pedir explicitamente.',
    entrada: z.object({ titulo: z.string().min(1).max(200), texto: z.string().min(1).max(200_000) }),
    somenteLeitura: false,
    async executar(tenantId, args) {
      const { titulo, texto } = args as { titulo: string; texto: string };
      const r = await ingerir({ armazem: deps.armazem, embedder: deps.embedder }, { tenantId, titulo, texto });
      return { id: r.documentoId, trechos: r.trechos, duplicado: r.duplicado };
    }
  };
  return [buscar, perguntar, listar, adicionar];
}
