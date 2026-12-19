// src/dashboard.ts
import * as z from 'zod/v4';

export const Spec = z.object({
  titulo: z.string().min(3).max(80),
  paineis: z.array(z.object({
    titulo: z.string().max(80),
    expr: z.string().min(3),
    unidade: z.enum(['percentunit', 's', 'reqps', 'bytes', 'short']),
    tipo: z.enum(['timeseries', 'stat']).default('timeseries')
  })).min(1).max(12)
});
export type SpecT = z.infer<typeof Spec>;

export function montarDashboard(spec: SpecT, uidFonte = 'prometheus') {
  return {
    title: spec.titulo, tags: ['gerado-por-ia', 'revisar'], timezone: 'browser', schemaVersion: 39, refresh: '30s',
    time: { from: 'now-3h', to: 'now' },
    panels: spec.paineis.map((p, i) => ({
      id: i + 1, type: p.tipo, title: p.titulo,
      gridPos: { x: (i % 2) * 12, y: Math.floor(i / 2) * 8, w: 12, h: 8 },
      datasource: { type: 'prometheus', uid: uidFonte },
      fieldConfig: { defaults: { unit: p.unidade }, overrides: [] },
      targets: [{ refId: 'A', expr: p.expr, legendFormat: '{{route}}' }]
    }))
  };
}
