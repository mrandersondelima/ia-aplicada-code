function rrf(listas, k = 60) {              // listas: arrays de ids ordenados por relevância
  const score = new Map();
  for (const lista of listas)
    lista.forEach((id, pos) => score.set(id, (score.get(id) ?? 0) + 1 / (k + pos + 1)));
  return [...score.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
rrf([[3, 1, 7], [1, 9, 3]]);   // [1, 3, 9, 7]: 1 e 3 aparecem bem nas duas
