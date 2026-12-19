// packages/core/src/agente/laco.ts
export interface Mensagem { papel: 'usuario' | 'agente' | 'ferramenta'; conteudo: string }
export type Passo = { tipo: 'resposta'; texto: string } | { tipo: 'ferramenta'; nome: string; args: unknown };

export interface Ferramenta {
  nome: string; descricao: string; exigeConfirmacao?: boolean;
  executar(args: unknown): Promise<string>;
}
export interface ModeloAgente { proximoPasso(historico: Mensagem[], ferramentas: { nome: string; descricao: string }[]): Promise<Passo> }

export interface ResultadoAgente { resposta: string; passos: number; chamadas: { nome: string; args: unknown; resultado: string }[]; encerradoPor: 'resposta' | 'limite_de_passos' }

export async function executarAgente(
  deps: { modelo: ModeloAgente; ferramentas: Ferramenta[]; confirmar: (nome: string, args: unknown) => Promise<boolean>; maxPassos?: number },
  pergunta: string
): Promise<ResultadoAgente> {
  const max = deps.maxPassos ?? 6;
  const historico: Mensagem[] = [{ papel: 'usuario', conteudo: pergunta }];
  const chamadas: ResultadoAgente['chamadas'] = [];
  const catalogo = deps.ferramentas.map(f => ({ nome: f.nome, descricao: f.descricao }));

  for (let passos = 1; passos <= max; passos++) {
    const p = await deps.modelo.proximoPasso(historico, catalogo);
    if (p.tipo === 'resposta') return { resposta: p.texto, passos, chamadas, encerradoPor: 'resposta' };

    const f = deps.ferramentas.find(x => x.nome === p.nome);
    let resultado: string;
    if (!f) resultado = `ERRO: ferramenta desconhecida (${p.nome})`;
    else if (f.exigeConfirmacao && !(await deps.confirmar(f.nome, p.args))) resultado = 'RECUSADO: a pessoa não confirmou a ação';
    else {
      try { resultado = await f.executar(p.args); }
      catch (e) { resultado = `ERRO: ${(e as Error).message}`; }
    }
    chamadas.push({ nome: p.nome, args: p.args, resultado });
    historico.push({ papel: 'agente', conteudo: `chamar ${p.nome}` }, { papel: 'ferramenta', conteudo: resultado });
  }
  return { resposta: 'Não consegui concluir dentro do limite de passos.', passos: max, chamadas, encerradoPor: 'limite_de_passos' };
}
