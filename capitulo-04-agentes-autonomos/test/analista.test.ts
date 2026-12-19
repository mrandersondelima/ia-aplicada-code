// test/analista.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LLMFalso } from '../src/llm.js';
import { Toolbox } from '../src/ferramentas.js';
import { Observador } from '../src/observador.js';
import { EmbedderLexico } from '../src/embeddings.js';
import { MemoriaLonga } from '../src/memoria.js';
import { dadosProduto } from '../src/tools/dados.js';
import { montarAnalista } from '../src/analista.js';

test('analista conclui, revisa e grava episódio', async () => {
  const llm = new LLMFalso([
    { content: '{"passos":["consultar dados de alfa"]}' },                                   // planejar
    { toolCalls: [{ id: '1', name: 'dados-produto', args: { produto: 'alfa' } }] },            // executar: pede ferramenta
    m => ({ content: `Fatos: ${m.at(-1)!.content}` }),                                       // executar: conclui o passo
    m => ({ content: 'Alfa cresceu de 120 para 150.' }),                                       // sintetizar
    { content: 'APROVADO' },                                                                   // revisar
    { content: 'Sempre confirme os números na fonte.' }                                       // registrarEpisodio
  ]);
  const mem = new MemoriaLonga(new EmbedderLexico());
  const g = montarAnalista(llm, new Toolbox().registrar(dadosProduto), mem, new Observador(() => {}));
  const s = await g.invoke({ usuario: 'ana', objetivo: 'Como foi alfa?' }, { configurable: { thread_id: 't1' } });
  assert.equal(s.aprovado, true);
  assert.match(s.relatorio, /150/);
  assert.equal((await mem.buscar('ana', 'alfa números fonte', 5, 0)).length, 1);
});
