// dentro de um handler do servidor 'relatorios'
const billing = await obterClienteMcp('billing');   // Client já conectado (pool, reuso)
const r = await billing.callTool({ name: 'listar-inadimplentes', arguments: { diasMin: 60 } });
