// apps/web/src/app/api/tipos.ts
export interface Citacao { n: number; titulo: string; posicao: number }
export interface RespostaPergunta {
  resposta: string; abstencao: boolean; citacoes: Citacao[];
  uso: { tokensEntrada: number; tokensSaida: number }; custoUsd: number;
}
export interface DocumentoResumo { id: string; titulo: string }
export interface ResumoUso { perguntas: number; custoUsd: number }
export interface ErroApi { tipo: string; titulo: string; detalhes?: { campo: string; mensagem: string }[] }
