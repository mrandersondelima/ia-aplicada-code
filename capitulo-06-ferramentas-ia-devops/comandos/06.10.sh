# Comandos de exemplo do livro (seção 6.10).
# Execute passo a passo, adaptando ao seu ambiente; não é um script pronto para rodar de uma vez.

# --- 6.10.3 Infracost: custo no momento da mudança
infracost breakdown --path infra/ --format json --out-file base.json         # estado atual (main)
infracost diff --path infra/ --compare-to base.json --format json --out-file diff.json
infracost comment github --path diff.json --repo $REPO --pull-request $PR --github-token $TOKEN --behavior update
