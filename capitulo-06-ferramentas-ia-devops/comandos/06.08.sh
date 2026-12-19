# Comandos de exemplo do livro (seção 6.8).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 6.8.2 Rodando os scanners e lendo a saída
# Trivy: imagem, sistema de arquivos e configuração IaC
trivy image --severity HIGH,CRITICAL --ignore-unfixed --format json -o trivy-img.json minha-api:1.4.2
trivy fs --scanners vuln,secret,misconfig --format json -o trivy-fs.json .
trivy config --format json -o trivy-iac.json infra/

# Checkov: Terraform, Kubernetes, Dockerfile
checkov -d infra/ --framework terraform,kubernetes,dockerfile -o json > checkov.json

# Gitleaks: segredos no código e no histórico
gitleaks detect --source . --report-format json --report-path gitleaks.json

# Snyk (requer conta e token em SNYK_TOKEN)
snyk test --json > snyk.json
snyk container test minha-api:1.4.2 --json > snyk-container.json
