# Comandos de exemplo do livro (seção 6.3).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 6.3.3 Pulumi e Helm: o mesmo método em outras ferramentas
helm lint ./chart && helm template api ./chart -f values-prod.yaml | kubectl apply --dry-run=server -f -

# --- 6.3.4 plan e validate: o que cada um garante
terraform plan -out=plano.bin
terraform show -json plano.bin > plano.json
// src/resumoPlano.ts: resumo determinístico do plano

# --- 6.3.7 Drift: quando a realidade diverge do código
terraform plan -refresh-only -detailed-exitcode -input=false   # código de saída: 0 sem mudança, 1 erro, 2 mudanças detectadas
