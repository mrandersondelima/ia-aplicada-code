# Comandos de exemplo do livro (seção 6.5).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 6.5.8 Prática 3: diagnóstico automático de pods
kubectl create ns lab
kubectl -n lab run imagem-ruim --image=nginx:nao-existe-9.9
kubectl -n lab run quebra --image=busybox --restart=Always -- sh -c 'echo falhei; exit 1'
kubectl -n lab run oom --image=polinux/stress --restart=Always --limits=memory=50Mi -- stress --vm 1 --vm-bytes 200M --vm-hang 0   # --limits pode não existir em versões novas: use um manifesto com resources.limits
