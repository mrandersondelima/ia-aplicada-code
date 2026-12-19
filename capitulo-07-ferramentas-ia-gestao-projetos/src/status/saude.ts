// src/status/saude.ts
export type Cor = 'verde' | 'amarelo' | 'vermelho';
export interface Indicadores {
  probPrazo: number;          // 0..1 (da simulação de Monte Carlo)
  crescimentoEscopo: number;  // 0.12 = 12%
  riscosCriticosSemMitigacao: number;
  defeitosCriticos: number;
  gastoSobrePlano: number;    // 1.05 = 105%
  alocacaoMaxima: number;     // 1.1 = 110%
}
const ordem: Record<Cor, number> = { verde: 0, amarelo: 1, vermelho: 2 };
const pior = (cores: Cor[]) => cores.reduce((a, b) => (ordem[b] > ordem[a] ? b : a), 'verde' as Cor);

export function corPorDimensao(i: Indicadores): Record<string, { cor: Cor; valor: number; regra: string }> {
  const faixa = (v: number, verdeAte: number, amareloAte: number, menorMelhor = true): Cor => menorMelhor ? (v < verdeAte ? 'verde' : v < amareloAte ? 'amarelo' : 'vermelho') : (v >= verdeAte ? 'verde' : v >= amareloAte ? 'amarelo' : 'vermelho');
  return {
    prazo: { cor: faixa(i.probPrazo, 0.85, 0.5, false), valor: i.probPrazo, regra: 'verde ≥ 85%; amarelo ≥ 50%' },
    escopo: { cor: faixa(i.crescimentoEscopo, 0.1, 0.2), valor: i.crescimentoEscopo, regra: 'verde < 10%; amarelo < 20%' },
    riscos: { cor: i.riscosCriticosSemMitigacao === 0 ? 'verde' : i.riscosCriticosSemMitigacao === 1 ? 'amarelo' : 'vermelho', valor: i.riscosCriticosSemMitigacao, regra: 'verde = 0; amarelo = 1' },
    qualidade: { cor: i.defeitosCriticos === 0 ? 'verde' : i.defeitosCriticos <= 2 ? 'amarelo' : 'vermelho', valor: i.defeitosCriticos, regra: 'verde = 0; amarelo 1 a 2' },
    orcamento: { cor: i.gastoSobrePlano <= 1 ? 'verde' : i.gastoSobrePlano <= 1.1 ? 'amarelo' : 'vermelho', valor: i.gastoSobrePlano, regra: 'verde ≤ 100%; amarelo ≤ 110%' },
    equipe: { cor: i.alocacaoMaxima <= 1 ? 'verde' : i.alocacaoMaxima <= 1.2 ? 'amarelo' : 'vermelho', valor: i.alocacaoMaxima, regra: 'verde ≤ 100%; amarelo ≤ 120%' }
  };
}

export function saudeGeral(i: Indicadores, elevacaoManual?: { cor: Cor; motivo: string }) {
  const dims = corPorDimensao(i);
  const calculada = pior(Object.values(dims).map(d => d.cor));
  if (elevacaoManual && ordem[elevacaoManual.cor] < ordem[calculada]) throw new Error('A cor manual não pode ser melhor que a calculada sem uma revisão formal');
  if (elevacaoManual && !elevacaoManual.motivo.trim()) throw new Error('Informe o motivo da cor manual');
  return { cor: elevacaoManual && ordem[elevacaoManual.cor] > ordem[calculada] ? elevacaoManual.cor : calculada, calculada, dimensoes: dims, manual: elevacaoManual ?? null };
}
