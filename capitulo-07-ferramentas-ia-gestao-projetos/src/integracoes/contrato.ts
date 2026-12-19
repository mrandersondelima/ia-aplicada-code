// src/integracoes/contrato.ts
export interface NovaTarefa {
  chaveIdempotencia: string;                    // ex.: "ata-2026-12-16:acao-3"
  titulo: string; descricao: string;
  responsavel?: string;                         // identificador NA FERRAMENTA (ex.: accountId do Jira); mapeamento em outro lugar
  prazo?: string;                               // AAAA-MM-DD
  rotulos?: string[]; origemUrl?: string;       // link para a ata
}
export interface TarefaCriada { id: string; url: string; jaExistia: boolean }
export interface Quadro {
  nome: string;
  criarTarefa(t: NovaTarefa): Promise<TarefaCriada>;
  comentar(id: string, texto: string): Promise<void>;
  mudarStatus(id: string, status: string): Promise<void>;
}
export interface Mensageiro { enviar(canal: string, texto: string): Promise<void> }
