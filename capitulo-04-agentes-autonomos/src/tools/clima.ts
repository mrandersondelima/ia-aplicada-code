// src/tools/clima.ts: usa a API gratuita Open-Meteo (sem chave)
import * as z from 'zod/v4';
import type { Ferramenta } from '../ferramentas.js';

const Args = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180)
});

export const clima: Ferramenta<typeof Args> = {
  nome: 'clima-atual',
  descricao: 'Temperatura atual (°C) e vento (km/h) para uma coordenada. Se o usuário der só o nome da cidade, use antes `geocodificar`. Somente leitura.',
  args: Args,
  async executar({ latitude, longitude }) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m`;
    const ctrl = AbortSignal.timeout(8000);                 // timeout: nunca espere para sempre
    const r = await fetch(url, { signal: ctrl });
    if (!r.ok) throw new Error(`API de clima respondeu HTTP ${r.status}`);
    const j: any = await r.json();
    return `Temperatura ${j.current.temperature_2m} °C, vento ${j.current.wind_speed_10m} km/h.`;
  }
};
