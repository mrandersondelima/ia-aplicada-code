// src/operacao/retreino.ts
export interface Sinais { psi: number; quedaAcerto: number; correcoesNovas: number; diasDesdeTreino: number }
export interface PoliticaRetreino { psiMax: number; quedaMax: number; correcoesMin: number; diasMax: number }
export const POLITICA_PADRAO: PoliticaRetreino = { psiMax: 0.25, quedaMax: 0.03, correcoesMin: 300, diasMax: 180 };

/** Decide se vale iniciar um ciclo de retreino (que ainda precisa passar pela avaliação e pelo gate). */
export function deveRetreinar(s: Sinais, p: PoliticaRetreino = POLITICA_PADRAO) {
  const motivos: string[] = [];
  if (s.psi > p.psiMax) motivos.push(`PSI ${s.psi.toFixed(3)} acima de ${p.psiMax}`);
  if (s.quedaAcerto > p.quedaMax) motivos.push(`Queda de acerto de ${(s.quedaAcerto * 100).toFixed(1)} pontos`);
  if (s.correcoesNovas >= p.correcoesMin) motivos.push(`${s.correcoesNovas} correções acumuladas`);
  if (s.diasDesdeTreino >= p.diasMax) motivos.push(`${s.diasDesdeTreino} dias desde o último treino`);
  return { retreinar: motivos.length > 0, motivos };
}
