// src/humano/bem-estar.ts
export interface TriagemBemEstar { escalar: boolean; motivo?: string; resposta?: string }

const PADROES_CRISE: RegExp[] = [
  /\bquero (?:morrer|sumir)\b/i,
  /\bme matar\b/i,
  /\bsuic[ií]d/i,
  /\bnão aguento mais viver\b/i,
  /\bacabar com (?:a minha|minha) vida\b/i
];

export const RESPOSTA_ACOLHIMENTO = 'Sinto muito que você esteja passando por isso. Você não precisa enfrentar isso sozinho(a). Se você está em perigo agora, ligue para o SAMU (192). Você também pode falar com o Centro de Valorização da Vida pelo 188, a qualquer hora, gratuitamente. Vou avisar uma pessoa da nossa equipe para entrar em contato com você.';

/** Primeira camada de triagem. Em caso de indício, desvia para acolhimento e escalonamento humano. */
export function triagemDeBemEstar(texto: string): TriagemBemEstar {
  return PADROES_CRISE.some(p => p.test(texto))
    ? { escalar: true, motivo: 'Possível risco à vida', resposta: RESPOSTA_ACOLHIMENTO }
    : { escalar: false };
}
