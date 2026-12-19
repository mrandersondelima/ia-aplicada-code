// src/whatif.ts
import { caminhoCritico, type Atividade } from './cronograma.js';

export type Mudanca =
  | { tipo: 'atraso'; id: string; dias: number }
  | { tipo: 'duracao'; id: string; nova: number }
  | { tipo: 'remover-dependencia'; id: string; de: string }
  | { tipo: 'nova-atividade'; atividade: Atividade };

export function aplicar(base: Atividade[], m: Mudanca[]): Atividade[] {
  let plano = base.map(a => ({ ...a, depende: [...a.depende] }));
  for (const x of m) {
    if (x.tipo === 'atraso') plano = plano.map(a => a.id === x.id ? { ...a, duracao: a.duracao + x.dias } : a);
    if (x.tipo === 'duracao') plano = plano.map(a => a.id === x.id ? { ...a, duracao: x.nova } : a);
    if (x.tipo === 'remover-dependencia') plano = plano.map(a => a.id === x.id ? { ...a, depende: a.depende.filter(d => d !== x.de) } : a);
    if (x.tipo === 'nova-atividade') plano = [...plano, x.atividade];
  }
  return plano;
}

export function compararCenario(base: Atividade[], mudancas: Mudanca[]) {
  const antes = caminhoCritico(base), depois = caminhoCritico(aplicar(base, mudancas));
  return {
    duracaoAntes: antes.duracaoTotal, duracaoDepois: depois.duracaoTotal, deltaDias: depois.duracaoTotal - antes.duracaoTotal,
    caminhoAntes: antes.caminho, caminhoDepois: depois.caminho, mudouOCaminho: antes.caminho.join() !== depois.caminho.join()
  };
}
