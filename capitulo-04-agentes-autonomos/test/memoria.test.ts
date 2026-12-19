// test/memoria.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EmbedderLexico } from '../src/embeddings.js';
import { MemoriaLonga } from '../src/memoria.js';

test('recupera fato relevante e isola usuários', async () => {
  const m = new MemoriaLonga(new EmbedderLexico());
  await m.lembrar('ana', 'Ana prefere relatórios em planilha com gráficos de barras');
  await m.lembrar('ana', 'Ana mora em Fortaleza e trabalha com dados');
  await m.lembrar('bruno', 'Bruno prefere relatórios em texto curto');
  const r = await m.buscar('ana', 'qual formato de relatório ela prefere?');
  assert.match(r[0].texto, /planilha/);
  assert.ok(r.every(f => f.usuario === 'ana'));
});
