// platform/copilot/test/golden.test.ts (esqueleto)
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { classificarPod } from '../../../src/diagnostico-pod.js';   // ajuste o caminho conforme a sua estrutura

const casos = readdirSync('test/golden').filter(f => f.endsWith('.json')).map(f => ({ f, ...JSON.parse(readFileSync(`test/golden/${f}`, 'utf8')) }));
for (const c of casos) test(`golden: ${c.f}`, () => {
  const h = classificarPod(c.entrada.pod);
  assert.ok(h.some(x => x.causa.includes(c.esperado.causaContem)), `esperava causa contendo "${c.esperado.causaContem}", obteve ${JSON.stringify(h.map(x => x.causa))}`);
});
