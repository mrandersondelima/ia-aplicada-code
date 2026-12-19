// docs/roi.ts
export interface PremissasROI {
  incidentesPorMes: number; minutosMediosDeInvestigacaoAntes: number; minutosMediosDeInvestigacaoDepois: number; pessoasPorIncidente: number;
  custoHoraEngenharia: number;            // custo total por hora (salário + encargos)
  economiaNuvemMensal: number;
  custoMensalCopilot: number;             // infra + LLM + licenças
  custoDeConstrucao: number;              // horas × custo/hora (uma vez)
  meses: number;                          // horizonte
}

export function calcularROI(p: PremissasROI) {
  const horasEconomizadasMes = (p.incidentesPorMes * (p.minutosMediosDeInvestigacaoAntes - p.minutosMediosDeInvestigacaoDepois) * p.pessoasPorIncidente) / 60;
  const beneficioMensal = horasEconomizadasMes * p.custoHoraEngenharia + p.economiaNuvemMensal;
  const liquidoMensal = beneficioMensal - p.custoMensalCopilot;
  const totalBeneficio = beneficioMensal * p.meses, totalCusto = p.custoDeConstrucao + p.custoMensalCopilot * p.meses;
  return {
    horasEconomizadasMes: +horasEconomizadasMes.toFixed(1), beneficioMensal: +beneficioMensal.toFixed(0), liquidoMensal: +liquidoMensal.toFixed(0),
    roiPct: +(100 * (totalBeneficio - totalCusto) / totalCusto).toFixed(0),
    paybackMeses: liquidoMensal > 0 ? +(p.custoDeConstrucao / liquidoMensal).toFixed(1) : null
  };
}
