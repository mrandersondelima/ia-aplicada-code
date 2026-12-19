// src/multi/handoff.ts
import type { Agente, Estado } from './base.js';

export interface Resultado { estado: Estado; caminho: string[]; motivoParada: 'fim' | 'max-transferencias' | 'ciclo' | 'destino-inexistente' }

/** Cada agente devolve _proximo (outro agente) ou _fim. Controla ciclos e limites. */
export async function comHandoff(agentes: Agente[], inicial: string, estadoInicial: Estado, maxTransferencias = 5): Promise<Resultado> {
  const porNome = new Map(agentes.map(a => [a.nome, a])); let atual = inicial, estado = { ...estadoInicial }; const caminho: string[] = []; const pares = new Set<string>();
  for (let n = 0; n <= maxTransferencias; n++) {
    const a = porNome.get(atual); if (!a) return { estado, caminho, motivoParada: 'destino-inexistente' };
    caminho.push(atual);
    const p = await a.executar(estado);
    const { _proximo, _fim, ...resto } = p; estado = { ...estado, ...resto, historicoTransferencias: [...((estado.historicoTransferencias as string[]) ?? []), atual] };
    if (_fim || !_proximo) return { estado, caminho, motivoParada: 'fim' };
    const par = `${atual}>${_proximo}`; if (pares.has(par)) return { estado, caminho, motivoParada: 'ciclo' }; pares.add(par);          // A>B duas vezes = vaivem
    atual = _proximo;
  }
  return { estado, caminho, motivoParada: 'max-transferencias' };
}
