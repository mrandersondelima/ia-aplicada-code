// src/roadmap.ts
export interface ItemRoadmap { id: string; titulo: string; resultado: string; metrica: string; horizonte: 'agora' | 'proximo' | 'depois'; esforco: number }

/** Distribui os itens, já ordenados por prioridade, nos horizontes conforme a capacidade por sprint. */
export function montarRoadmap(ordenados: { id: string; titulo: string; esforco: number; resultado?: string; metrica?: string }[], capacidadePorSprint: number, sprintsAgora = 2, sprintsProximo = 3): ItemRoadmap[] {
  const limiteAgora = capacidadePorSprint * sprintsAgora, limiteProximo = limiteAgora + capacidadePorSprint * sprintsProximo;
  let acumulado = 0;
  return ordenados.map(i => {
    acumulado += i.esforco;
    const horizonte = acumulado <= limiteAgora ? 'agora' : acumulado <= limiteProximo ? 'proximo' : 'depois';
    return { id: i.id, titulo: i.titulo, resultado: i.resultado ?? '(definir)', metrica: i.metrica ?? '(definir)', horizonte, esforco: i.esforco };
  });
}
