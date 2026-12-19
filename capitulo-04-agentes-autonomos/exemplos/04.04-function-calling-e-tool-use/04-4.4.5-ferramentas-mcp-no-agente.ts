// em Toolbox (src/ferramentas.ts), adicione:
private brutas = new Map<string, { nome: string; descricao: string; schema: Record<string, unknown>; executar: (a: any) => Promise<string> }>();
registrarBruto(f: { nome: string; descricao: string; schema: Record<string, unknown>; executar: (a: any) => Promise<string> }) { this.brutas.set(f.nome, f); return this; }
// specs(): inclua também [...this.brutas.values()].map(f => ({ name: f.nome, description: f.descricao, schema: f.schema }))
// executar(): se `this.brutas.has(c.name)`, chame f.executar(c.args) dentro do mesmo try/catch
