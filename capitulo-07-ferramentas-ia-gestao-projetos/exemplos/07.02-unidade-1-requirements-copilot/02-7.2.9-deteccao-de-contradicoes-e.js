export function numerosPorContexto(historias: HistoriaT[]) {
  const mapa = new Map<string, Set<string>>();
  for (const h of historias) {
    const texto = [h.quero, ...h.criterios.flatMap(c => [...c.dado, ...c.quando, ...c.entao])].join(' ');
    for (const m of texto.matchAll(/([a-záéíóúãõç]+(?:\s+[a-záéíóúãõç]+)?)\s+(?:em\s+|de\s+|até\s+)?(\d+)\s*(min|h|horas|dias|%|s)\b/gi)) {
      const k = m[1].toLowerCase(); mapa.set(k, (mapa.get(k) ?? new Set()).add(`${m[2]} ${m[3]}`));
    }
  }
  return [...mapa].filter(([, v]) => v.size > 1).map(([contexto, v]) => ({ contexto, valores: [...v] }));   // suspeitos de contradição
}
