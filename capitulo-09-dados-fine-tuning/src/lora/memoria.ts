// src/lora/memoria.ts
export type Modo = 'completo' | 'lora_fp16' | 'qlora_4bit';

export const parametrosLoRA = (d: number, k: number, r: number) => r * (d + k);

/** Estimativa por regra de bolso, sem ativações. `treinaveis` só se aplica a LoRA e QLoRA. */
export function estimarMemoriaGB(parametros: number, modo: Modo, treinaveis = 0) {
  const GB = 1e9;
  const pesos = (modo === 'qlora_4bit' ? 0.5 : 2) * parametros;
  const treino = modo === 'completo' ? 14 * parametros : 16 * treinaveis;      // gradientes + estado do otimizador + cópia em 32 bits
  return { pesosGB: pesos / GB, treinoGB: treino / GB, totalGB: (pesos + treino) / GB };
}
// estimarMemoriaGB(7e9, 'completo').totalGB      === 112
// estimarMemoriaGB(7e9, 'lora_fp16', 4_194_304).totalGB   ~ 14.07
// estimarMemoriaGB(7e9, 'qlora_4bit', 4_194_304).totalGB  ~ 3.57
