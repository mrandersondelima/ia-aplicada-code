// src/operacao/deriva.ts
/** PSI entre duas distribuições de categorias (contagens ou proporções, mesma ordem). `eps` evita log de zero. */
export function psi(esperado: number[], observado: number[], eps = 1e-4): number {
  if (esperado.length !== observado.length || esperado.length === 0) throw new Error('Distribuições de tamanhos diferentes ou vazias');
  const norm = (v: number[]) => {
    const s = v.reduce((a, b) => a + b, 0);
    if (s <= 0) throw new Error('Distribuição sem massa');
    return v.map(x => Math.max(x / s, eps));
  };
  const e = norm(esperado), o = norm(observado);
  return e.reduce((soma, ei, i) => soma + (o[i] - ei) * Math.log(o[i] / ei), 0);
}

export const classificarPSI = (v: number) => (v < 0.1 ? 'estavel' : v <= 0.25 ? 'moderada' : 'grande');
// psi([50, 30, 20], [40, 30, 30]) ~ 0.0629 -> 'estavel'
