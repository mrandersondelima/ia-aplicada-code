// src/main.ts
import { LLMAnthropic } from './llmAnthropic.js';
import { EmbedderLexico } from './embeddings.js';   // troque por embeddings reais em produção
import { MemoriaLonga } from './memoria.js';
import { Toolbox } from './ferramentas.js';
import { Observador } from './observador.js';
import { montarAnalista } from './analista.js';
import { cotacao } from './tools/cambio.js';
import { dadosProduto, crescimento } from './tools/dados.js';

const mem = new MemoriaLonga(new EmbedderLexico(), 'memoria.json'); await mem.carregar();
const tools = new Toolbox().registrar(cotacao).registrar(dadosProduto).registrar(crescimento);
const obs = new Observador();
const analista = montarAnalista(new LLMAnthropic(), tools, mem, obs);

const saida = await analista.invoke(
  { usuario: 'ana', objetivo: 'Compare o crescimento de vendas dos produtos alfa e gama entre 2025 e 2026 e informe a cotação USD/BRL de hoje.' },
  { configurable: { thread_id: 'ana-1' } }
);
console.log(saida.relatorio);
