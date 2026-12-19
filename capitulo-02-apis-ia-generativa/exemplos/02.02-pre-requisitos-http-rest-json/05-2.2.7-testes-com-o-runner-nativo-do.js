import test from 'node:test';
import assert from 'node:assert/strict';

function soma(a, b) { return a + b; }

test('soma dois números', () => {
  assert.equal(soma(2, 3), 5);
});
