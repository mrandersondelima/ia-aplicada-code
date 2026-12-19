// src/multi/grupo.ts
import type { LLM, Msg } from '../kit/llm.js';

export interface Participante { nome: string; papel: string; llm: LLM }
export async function conversaEmGrupo(o: { tema: string; participantes: Participante[]; maxMensagens?: number; terminou?: (historico: { de: string; texto: string }[]) => boolean; orcamentoUSD?: number }) {
  const max = o.maxMensagens ?? 8, historico: { de: string; texto: string }[] = []; let custo = 0, i = 0;
  while (historico.length < max && custo < (o.orcamentoUSD ?? 0.1)) {
    const p = o.participantes[i++ % o.participantes.length];                                             // rodízio: regra simples e previsível
    const msgs: Msg[] = [
      { role: 'system', content: `Você é ${p.nome}, ${p.papel}. Participe de uma discussão sobre: ${o.tema}. Seja breve (máx. 3 frases). Discorde quando houver motivo; não repita o que já foi dito. Quando o grupo chegar a uma conclusão, escreva CONCLUSÃO: seguida dela.` },
      { role: 'user', content: historico.length ? historico.map(h => `${h.de}: ${h.texto}`).join('\n') : 'Comece a discussão.' }
    ];
    const r = await p.llm.chat(msgs); custo += r.custoUSD; historico.push({ de: p.nome, texto: r.conteudo });
    if (o.terminou?.(historico) || /CONCLUSÃO:/.test(r.conteudo)) return { historico, motivoParada: 'conclusao' as const, custoUSD: custo };
  }
  return { historico, motivoParada: historico.length >= max ? 'max-mensagens' as const : 'orcamento' as const, custoUSD: custo };
}
