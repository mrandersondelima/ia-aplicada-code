export function dependenciasQuebradas(itens: ItemRoadmap[], depende: Record<string, string[]>) {
  const ordem = { agora: 0, proximo: 1, depois: 2 } as const;
  const h = new Map(itens.map(i => [i.id, ordem[i.horizonte]]));
  const out: string[] = [];
  for (const [id, deps] of Object.entries(depende)) for (const d of deps) if ((h.get(d) ?? 0) > (h.get(id) ?? 0)) out.push(`${id} (${itens.find(i => i.id === id)?.horizonte}) depende de ${d} (${itens.find(i => i.id === d)?.horizonte})`);
  return out;
}
