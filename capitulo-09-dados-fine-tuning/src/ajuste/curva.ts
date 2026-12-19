// src/ajuste/curva.ts
export interface PontoCurva { step: number; trainLoss?: number; validLoss?: number }

/** Lê um CSV de resultados com colunas step, train_loss e valid_loss (nomes conforme o arquivo de resultados do provedor; ajuste se preciso). */
export function lerResultadosCSV(texto: string): PontoCurva[] {
  const [cab, ...linhas] = texto.trim().split(/\r?\n/);
  const cols = cab.split(',');
  const num = (c: string[], nome: string) => { const i = cols.indexOf(nome); const v = i >= 0 ? c[i] : ''; return v === undefined || v === '' ? undefined : Number(v); };
  return linhas.filter(l => l.trim()).map(l => { const c = l.split(','); return { step: Number(num(c, 'step')), trainLoss: num(c, 'train_loss'), validLoss: num(c, 'valid_loss') }; });
}

/** Índice da melhor medição de validação e se o treino deveria ter parado (sem melhora por `paciencia` medições seguidas). */
export function melhorPonto(valid: number[], paciencia = 2): { melhor: number; parouEm: number | null } {
  if (valid.length === 0) throw new Error('Sem medições de validação');
  let melhor = 0, semMelhora = 0;
  for (let i = 1; i < valid.length; i++) {
    if (valid[i] < valid[melhor]) { melhor = i; semMelhora = 0; }
    else if (++semMelhora >= paciencia) return { melhor, parouEm: i };
  }
  return { melhor, parouEm: null };
}

/** Diferença entre validação e treino no ponto final: um aumento grande sugere overfitting. */
export const lacunaGeneralizacao = (train: number, valid: number) => valid - train;
