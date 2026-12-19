// src/verificar-requisitos.ts
import type { ExtracaoT, HistoriaT } from './requisitos.js';

const VAGAS = /\b(rápid[oa]s?|fácil|fáceis|amigável|intuitiv[oa]|flexível|robust[oa]|moderno|melhor|adequad[oa]|quando possível|etc\.?|e assim por diante|entre outros|suficiente|alguns?|vários)\b/i;
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

export interface Achado { historia: string; tipo: 'citacao-inexistente' | 'sem-citacao' | 'palavra-vaga' | 'grande-demais' | 'duplicada' | 'criterio-fraco'; detalhe: string }

export function verificar(ex: ExtracaoT, fonte: string): Achado[] {
  const out: Achado[] = []; const f = norm(fonte); const vistos = new Map<string, string>();
  for (const ep of ex.epicos) for (const h of ep.historias as HistoriaT[]) {
    const t = h.titulo;
    if (h.citacaoOrigem) { if (!f.includes(norm(h.citacaoOrigem))) out.push({ historia: t, tipo: 'citacao-inexistente', detalhe: `A citação não aparece na fonte: "${h.citacaoOrigem.slice(0, 80)}"` }); }
    else out.push({ historia: t, tipo: 'sem-citacao', detalhe: 'Sem citação: trate como suposição e valide com o solicitante' });

    const texto = [h.quero, h.para, ...h.criterios.flatMap(c => [...c.dado, ...c.quando, ...c.entao])].join(' ');
    const vaga = texto.match(VAGAS); if (vaga) out.push({ historia: t, tipo: 'palavra-vaga', detalhe: `Termo vago: "${vaga[0]}"` });

    if (h.criterios.length > 6) out.push({ historia: t, tipo: 'grande-demais', detalhe: `${h.criterios.length} cenários: considere dividir` });
    for (const c of h.criterios) if (!/\d|"[^"]+"|\b(status|mensagem|e-mail|erro|bloquead|exib)/i.test(c.entao.join(' '))) out.push({ historia: t, tipo: 'criterio-fraco', detalhe: `Cenário "${c.titulo}": o resultado esperado não parece observável` });

    const k = norm(h.quero); if (vistos.has(k)) out.push({ historia: t, tipo: 'duplicada', detalhe: `Mesmo "quero" que "${vistos.get(k)}"` }); else vistos.set(k, t);
  }
  return out;
}
