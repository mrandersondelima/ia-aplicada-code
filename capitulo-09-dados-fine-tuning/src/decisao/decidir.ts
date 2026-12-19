// src/decisao/decidir.ts
export type Problema = 'formato' | 'tom' | 'conhecimento' | 'raciocinio' | 'custo_latencia' | 'classificacao_extracao';
export interface Situacao {
  problema: Problema; conhecimentoMuda: boolean; jaTentouPromptComExemplos: boolean; temAvaliacao: boolean;
  exemplosDeQualidade: number; volumeMensal: number; dadosSensiveisSemGovernanca: boolean; requisitosEstaveis: boolean;
}
export type Recomendacao = 'rag' | 'prompt' | 'nao_fazer_ainda' | 'fine_tuning_piloto' | 'fine_tuning';
export interface Veredito { recomendacao: Recomendacao; motivos: string[]; pendencias: string[] }

export function decidir(s: Situacao): Veredito {
  const motivos: string[] = [], pendencias: string[] = [];
  if (!s.temAvaliacao) pendencias.push('Crie um conjunto de avaliação com casos realistas e uma métrica');
  if (s.dadosSensiveisSemGovernanca) pendencias.push('Defina base legal, anonimização e retenção dos dados de treino');
  if (!s.requisitosEstaveis) pendencias.push('Estabilize os requisitos (ou aceite retreinar a cada mudança)');
  if (s.exemplosDeQualidade < 50) pendencias.push('Reuna pelo menos 50 exemplos de qualidade (o ideal são centenas)');

  if (s.problema === 'conhecimento' || s.conhecimentoMuda) {
    motivos.push('O problema envolve conhecimento (ou conhecimento que muda): o ajuste não ensina fatos de forma confiável');
    return { recomendacao: 'rag', motivos, pendencias: [] };
  }
  if (s.problema === 'raciocinio') {
    motivos.push('Ajustar um modelo não cria capacidade de raciocínio que ele não tem; teste um modelo mais capaz ou com raciocínio estendido');
    return { recomendacao: 'prompt', motivos, pendencias: [] };
  }
  if (!s.jaTentouPromptComExemplos) {
    motivos.push('Esgote antes o prompt com instruções claras, exemplos e saída estruturada: é o degrau mais barato');
    return { recomendacao: 'prompt', motivos, pendencias };
  }
  if (s.problema === 'custo_latencia' && s.volumeMensal < 50_000) {
    motivos.push('Com volume baixo, o ajuste dificilmente se paga; prefira cache de prompt e roteamento');
    return { recomendacao: 'prompt', motivos, pendencias };
  }
  if (!s.temAvaliacao || s.dadosSensiveisSemGovernanca || s.exemplosDeQualidade < 50) {
    motivos.push('Há pré-requisitos pendentes antes de qualquer treino');
    return { recomendacao: 'nao_fazer_ainda', motivos, pendencias };
  }
  motivos.push('O defeito é de comportamento (formato, tom, tarefa estreita) e o prompt já foi esgotado');
  const maduro = s.exemplosDeQualidade >= 500 && s.volumeMensal >= 50_000 && s.requisitosEstaveis;
  if (maduro) { motivos.push('Há dados, volume e estabilidade suficientes'); return { recomendacao: 'fine_tuning', motivos, pendencias }; }
  return { recomendacao: 'fine_tuning_piloto', motivos: [...motivos, 'Comece com um piloto pequeno e compare com a linha de base'], pendencias };
}
