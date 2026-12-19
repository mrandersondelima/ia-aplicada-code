// packages/cli/src/main.ts
import { parseArgs } from 'node:util';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import {
  ArmazemEmArquivo, EmbeddingFalso, ModeloFalso, ingerir, responder, avaliar, carregarConfig,
  ModeloCompativel, EmbeddingCompativel, type CasoDourado
} from '@baseviva/core';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { tenant: { type: 'string', default: 'demo' }, titulo: { type: 'string' }, banco: { type: 'string', default: '.baseviva.json' }, k: { type: 'string', default: '5' } }
});
const [comando, alvo] = positionals;

const cfg = carregarConfig();
const real = Boolean(cfg.MODEL_API_KEY && process.env.MODEL_BASE_URL);
const embedder = real
  ? new EmbeddingCompativel({ baseUrl: process.env.MODEL_BASE_URL!, apiKey: cfg.MODEL_API_KEY!, modelo: cfg.EMBEDDING_MODEL }, Number(process.env.EMBEDDING_DIM ?? 768))
  : new EmbeddingFalso();
const modelo = real
  ? new ModeloCompativel({ baseUrl: process.env.MODEL_BASE_URL!, apiKey: cfg.MODEL_API_KEY!, modelo: cfg.MODEL_NAME })
  : new ModeloFalso(u => `Segundo o documento [1]. (modo demonstração, resposta simulada)`);
if (!real) console.error('Aviso: sem MODEL_API_KEY/MODEL_BASE_URL; usando modelos falsos.');

const armazem = new ArmazemEmArquivo(values.banco!);
await armazem.carregar();
const precos = { entradaPorMilhao: 0.5, saidaPorMilhao: 2 }; // fictícios; leia de configuração

switch (comando) {
  case 'ingest': {
    if (!alvo) throw new Error('Uso: ingest <arquivo> [--tenant t] [--titulo t]');
    const texto = await readFile(alvo, 'utf8');
    const r = await ingerir({ armazem, embedder }, { tenantId: values.tenant!, titulo: values.titulo ?? basename(alvo), texto });
    await armazem.salvar();
    console.log(r.duplicado ? 'Documento já indexado (ignorado).' : `Indexado: ${r.trechos} trechos.`);
    break;
  }
  case 'ask': {
    if (!alvo) throw new Error('Uso: ask "pergunta" [--tenant t]');
    const r = await responder({ armazem, embedder, modelo, precos }, values.tenant!, alvo, { k: Number(values.k) });
    console.log(r.texto);
    for (const c of r.citacoes) console.log(`  [${c.n}] ${c.titulo} (trecho ${c.posicao})`);
    console.error(`tokens: ${r.uso.tokensEntrada}/${r.uso.tokensSaida}  custo: ${r.custoUsd.toFixed(6)} USD  latência: ${Math.round(r.latenciaMs)} ms`);
    break;
  }
  case 'docs': {
    for (const d of await armazem.listarDocumentos(values.tenant!)) console.log(`${d.id}  ${d.titulo}`);
    break;
  }
  case 'remove': {
    if (!alvo) throw new Error('Uso: remove <id-do-documento>');
    console.log(`${await armazem.removerDocumento(values.tenant!, alvo)} trechos removidos.`);
    await armazem.salvar();
    break;
  }
  case 'eval': {
    if (!alvo) throw new Error('Uso: eval <casos.json>');
    const casos = JSON.parse(await readFile(alvo, 'utf8')) as CasoDourado[];
    const rel = await avaliar(casos, async pergunta => {
      const resposta = await responder({ armazem, embedder, modelo, precos }, values.tenant!, pergunta);
      return { titulosRecuperados: resposta.citacoes.map(c => c.titulo), resposta };
    });
    console.log(JSON.stringify(rel, null, 2));
    break;
  }
  default:
    console.error('Comandos: ingest | ask | docs | remove | eval');
    process.exitCode = 1;
}
