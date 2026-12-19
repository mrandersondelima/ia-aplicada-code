export function gateDeCusto(diff: { totalMonthlyCost?: string; diffTotalMonthlyCost?: string }, limiteMensal = 500) {
  const delta = Number(diff.diffTotalMonthlyCost ?? 0);
  return delta > limiteMensal ? { ok: false, motivo: `Aumento estimado de ${delta.toFixed(2)}/mês excede ${limiteMensal}; requer aprovação` } : { ok: true, motivo: `Variação estimada: ${delta.toFixed(2)}/mês` };
}
