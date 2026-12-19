// exemplo: playbook de reiniciar pod com canary e limites embutidos
export const reiniciarPodOOM = (k: { reiniciarPod(ns: string, pod: string): Promise<void>; replicasProntas(ns: string, app: string): Promise<number>; reinicios(ns: string, pod: string, minutos: number): Promise<number> }): Playbook => ({
  id: 'pod-oomkilled-repetido', alerta: 'PodOOMKilledRepetido', nivel: 1,
  escopo: { ambientes: ['dev', 'staging'], namespacesProibidos: ['kube-system', 'pagamentos'] },
  limites: { maxPorHora: 2, maxPorDia: 5 },
  precondicoes: ['replicas_prontas_minimas', 'sem_incidente_aberto', 'fora_de_congelamento'],
  janelaValidacaoMin: 10,
  async mitigar(ctx) {
    if (!ctx.alerta.pod) throw new Error('Alerta sem pod');
    await k.reiniciarPod(ctx.alerta.namespace, ctx.alerta.pod);        // um pod apenas: raio de ação mínimo
    return { descricao: `Reiniciado o pod ${ctx.alerta.pod}` };          // reiniciar não tem "desfazer"
  },
  async validar(ctx) { return (await k.reinicios(ctx.alerta.namespace, ctx.alerta.pod!, 10)) === 0; }
});
