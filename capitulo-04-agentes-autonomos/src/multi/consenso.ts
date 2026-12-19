// src/multi/consenso.ts
import type { LLM } from '../llm.js';
export async function consenso(llms: LLM[], pergunta: string, opcoes: string[]) {
  const votos = await Promise.all(llms.map(async l => {
    const r = await l.chat([
      { role: 'system', content: `Responda APENAS com uma das opções: ${opcoes.join(' | ')}` },
      { role: 'user', content: pergunta }
    ]);
    const v = opcoes.find(o => r.content.trim().toLowerCase() === o.toLowerCase());
    return v ?? null;
  }));
  const validos = votos.filter((v): v is string => v !== null);
  const placar = new Map<string, number>();
  for (const v of validos) placar.set(v, (placar.get(v) ?? 0) + 1);
  const ordenado = [...placar.entries()].sort((a, b) => b[1] - a[1]);
  const [lider, n] = ordenado[0] ?? [null, 0];
  const maioria = n > validos.length / 2;
  return { decisao: maioria ? lider : null, placar: Object.fromEntries(placar), escalarParaHumano: !maioria };
}
