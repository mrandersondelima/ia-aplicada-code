# Comandos de exemplo do livro (seção 6.1).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 6.1.2 Linha de comando Linux essencial
pwd; ls -la; cd /var/log            # onde estou, listar, navegar
grep -i "erro" app.log | tail -n 20 # filtrar e ver as últimas linhas
journalctl -u meu-servico -n 100    # logs de um serviço systemd
curl -s -o /dev/null -w "%{http_code}\n" https://exemplo.com/saude
ps aux | grep node; top             # processos e consumo
df -h; free -m                      # disco e memória
chmod 600 chave.pem                 # permissões (dono lê e escreve)

# --- 6.1.4 Containers e Docker
docker build -t minha-api:1.0 .
docker run --rm -p 3000:3000 minha-api:1.0

# --- 6.1.6 Infraestrutura como Código (IaC) e Terraform
terraform init       # baixa provedores
terraform fmt        # formata
terraform validate   # confere sintaxe e consistência
terraform plan       # mostra o que mudaria (não altera nada)
terraform apply      # aplica
