// src/ajuste/provedor.ts
export interface ConfigAjuste {
  modeloBase: string; sufixo: string; epocas?: number; taxaMultiplicador?: number; tamanhoLote?: number; semente?: number; tamanhoAdaptador?: 1 | 2 | 4 | 8;
}
export type EstadoJob = 'validando' | 'na_fila' | 'executando' | 'concluido' | 'falhou' | 'cancelado';
export interface StatusJob { id: string; estado: EstadoJob; modeloAjustado?: string; erro?: string }

export interface ProvedorDeAjuste {
  readonly nome: string;
  /** Envia o arquivo e devolve um identificador usado ao criar o job (id de arquivo ou URI de armazenamento). */
  enviarDados(caminhoLocal: string): Promise<string>;
  criarJob(c: ConfigAjuste, treinoId: string, validacaoId?: string): Promise<string>;
  status(jobId: string): Promise<StatusJob>;
  cancelar(jobId: string): Promise<void>;
  eventos?(jobId: string): Promise<string[]>;
}

export class ErroAjuste extends Error {
  constructor(mensagem: string, readonly status?: StatusJob) { super(mensagem); this.name = 'ErroAjuste'; }
}

export interface OpcoesExecucao {
  intervaloMs?: number; limiteMs?: number;
  dormir?: (ms: number) => Promise<void>; agora?: () => number;       // injetáveis para testes
  aoMudar?: (s: StatusJob) => void;
}

/** Envia os dados, cria o job e acompanha até o fim. Lança ErroAjuste se falhar, for cancelado ou estourar o tempo (nesse caso, cancela o job). */
export async function executarAjuste(p: ProvedorDeAjuste, c: ConfigAjuste, arquivos: { treino: string; validacao?: string }, o: OpcoesExecucao = {}): Promise<StatusJob> {
  const dormir = o.dormir ?? (ms => new Promise<void>(r => setTimeout(r, ms)));
  const agora = o.agora ?? Date.now;
  const treinoId = await p.enviarDados(arquivos.treino);
  const validacaoId = arquivos.validacao ? await p.enviarDados(arquivos.validacao) : undefined;
  const jobId = await p.criarJob(c, treinoId, validacaoId);
  const inicio = agora(); let ultimo: EstadoJob | undefined;
  for (;;) {
    const s = await p.status(jobId);
    if (s.estado !== ultimo) { ultimo = s.estado; o.aoMudar?.(s); }
    if (s.estado === 'concluido') return s;
    if (s.estado === 'falhou' || s.estado === 'cancelado') throw new ErroAjuste(`Job ${jobId} terminou como ${s.estado}: ${s.erro ?? 'sem detalhes'}`, s);
    if (agora() - inicio > (o.limiteMs ?? 6 * 3_600_000)) { await p.cancelar(jobId); throw new ErroAjuste(`Tempo limite excedido; job ${jobId} cancelado`, s); }
    await dormir(o.intervaloMs ?? 30_000);
  }
}
