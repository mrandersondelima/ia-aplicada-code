// src/reuniao/followup.ts
export interface AcaoConfirmada { id: string; descricao: string; responsavel: string; prazo: string; reuniaoId: string; status: 'aberta' | 'feita' | 'cancelada' }

export function pendentesParaPauta(acoes: AcaoConfirmada[], hoje: string) {
  const abertas = acoes.filter(a => a.status === 'aberta');
  return {
    atrasadas: abertas.filter(a => a.prazo < hoje).sort((a, b) => a.prazo.localeCompare(b.prazo)),
    vencendoEm3Dias: abertas.filter(a => a.prazo >= hoje && (new Date(a.prazo).getTime() - new Date(hoje).getTime()) / 86_400_000 <= 3),
    demais: abertas.filter(a => a.prazo > hoje)
  };
}

/** Lembrete individual: só dados do próprio responsável. */
export const lembrete = (a: AcaoConfirmada) => `Olá, ${a.responsavel}! Lembrete: "${a.descricao}" (combinada em ${a.reuniaoId}) vence em ${a.prazo}. Precisa de ajuda ou de ajustar o prazo?`;
