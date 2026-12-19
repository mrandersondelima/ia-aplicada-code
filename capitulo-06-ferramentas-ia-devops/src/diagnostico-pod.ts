// src/diagnostico-pod.ts
export interface Hipotese { causa: string; confianca: 'alta' | 'media' | 'baixa'; evidencias: string[]; proximosPassos: string[] }

const ESTADOS = (s: any) => ({ waiting: s?.waiting, terminated: s?.terminated });

export function classificarPod(pod: any): Hipotese[] {
  const h: Hipotese[] = [];
  const fase = pod.status?.phase as string | undefined;

  // Pending: agendamento
  if (fase === 'Pending') {
    const c = (pod.status?.conditions ?? []).find((x: any) => x.type === 'PodScheduled' && x.status === 'False');
    if (c) h.push({
      causa: 'Não agendado (Pending)', confianca: 'alta',
      evidencias: [`PodScheduled=False: ${c.reason}: ${c.message}`],
      proximosPassos: /Insufficient/.test(c.message) ? ['Comparar requests do pod com a capacidade livre dos nós', 'Verificar autoscaler de nós']
        : /taint/.test(c.message) ? ['Verificar tolerations e taints dos nós']
        : /PersistentVolumeClaim/.test(c.message) ? ['Verificar o PVC e o StorageClass'] : ['Ler Events do pod']
    });
  }

  for (const cs of pod.status?.containerStatuses ?? []) {
    const atual = ESTADOS(cs.state), ultimo = ESTADOS(cs.lastState), nome = cs.name;
    const reason = atual.waiting?.reason as string | undefined;

    if (reason === 'ImagePullBackOff' || reason === 'ErrImagePull') {
      const msg = atual.waiting?.message ?? '';
      h.push({
        causa: /unauthorized|denied|authentication/i.test(msg) ? 'Falha de autenticação no registro (imagePullSecret)'
             : /not found|manifest unknown/i.test(msg) ? 'Imagem ou tag inexistente' : 'Não foi possível baixar a imagem',
        confianca: msg ? 'alta' : 'media',
        evidencias: [`container ${nome}: ${reason}: ${msg}`, `imagem: ${cs.image}`],
        proximosPassos: ['Conferir a tag no registro', 'Conferir imagePullSecrets do pod/serviceaccount']
      });
    }

    if (reason === 'CreateContainerConfigError') {
      h.push({ causa: 'ConfigMap/Secret ou chave ausente', confianca: 'alta',
        evidencias: [`container ${nome}: ${atual.waiting?.message}`], proximosPassos: ['Listar configmaps/secrets do namespace', 'Conferir nomes e chaves'] });
    }

    const term = ultimo.terminated ?? atual.terminated;
    if (reason === 'CrashLoopBackOff' || (cs.restartCount ?? 0) >= 3) {
      if (term?.reason === 'OOMKilled' || term?.exitCode === 137 && term?.reason === 'OOMKilled') {
        h.push({ causa: 'Memória acima do limite (OOMKilled)', confianca: 'alta',
          evidencias: [`container ${nome}: lastState.terminated.reason=OOMKilled, exitCode=${term.exitCode}`, `restarts=${cs.restartCount}`],
          proximosPassos: ['Comparar uso de memória (p95/p99) com limits.memory', 'Investigar vazamento ou pico (lote, cache)'] });
      } else if (term?.exitCode === 137) {
        h.push({ causa: 'Processo morto por SIGKILL (provável liveness probe ou pressão no nó)', confianca: 'media',
          evidencias: [`container ${nome}: exitCode=137 sem OOMKilled`], proximosPassos: ['Ler Events por "Liveness probe failed"', 'Checar pressão de memória no nó'] });
      } else if (term?.exitCode === 127 || term?.exitCode === 126) {
        h.push({ causa: 'Comando não encontrado ou não executável', confianca: 'alta',
          evidencias: [`container ${nome}: exitCode=${term.exitCode}`], proximosPassos: ['Conferir command/args e o ENTRYPOINT da imagem'] });
      } else if (typeof term?.exitCode === 'number' && term.exitCode !== 0) {
        h.push({ causa: `Aplicação terminou com erro (exitCode ${term.exitCode})`, confianca: 'media',
          evidencias: [`container ${nome}: exitCode=${term.exitCode}, reason=${term.reason ?? '-'}`], proximosPassos: ['Ler logs do container anterior (--previous)', 'Procurar variáveis/segredos ausentes e dependências fora do ar'] });
      } else {
        h.push({ causa: 'Reinicializações frequentes', confianca: 'baixa',
          evidencias: [`container ${nome}: restarts=${cs.restartCount}`], proximosPassos: ['Ler logs e Events'] });
      }
    }
  }

  if (fase === 'Evicted' || pod.status?.reason === 'Evicted')
    h.push({ causa: 'Pod expulso pelo nó', confianca: 'alta', evidencias: [`status.reason=Evicted: ${pod.status?.message}`], proximosPassos: ['Ver pressão de disco/memória do nó', 'Revisar requests'] });
  return h;
}
