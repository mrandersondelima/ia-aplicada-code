test('corrige após falha de validate e entrega na 2ª volta', async () => {
  const chamadas: string[] = [];
  let n = 0;
  const exec: Executor = async (cmd, args) => {
    chamadas.push(`${cmd} ${args[0]}`);
    if (args[0] === 'validate') { n++; return n === 1 ? { ok: false, saida: 'Error: Unsupported argument "bucket_name"' } : { ok: true, saida: '' }; }
    return { ok: true, saida: '' };
  };
  const bom = JSON.stringify({ arquivos: { 'main.tf': 'resource "aws_s3_bucket" "b" {}\n' } });
  const llm = new LLMFalso([{ content: bom }, { content: bom }]);
  const r = await gerarModulo(llm, exec, 'bucket de logs', 3);
  assert.equal(r.ok, true); assert.equal(r.voltas, 2);
});

test('rejeita caminhos perigosos nos arquivos gerados', async () => {
  const llm = new LLMFalso([{ content: JSON.stringify({ arquivos: { '../../etc/cron.d/x.tf': 'x' } }) }, { content: '{}' }, { content: '{}' }]);
  const r = await gerarModulo(llm, async () => ({ ok: true, saida: '' }), 'x', 3);
  assert.equal(r.ok, false);
});
