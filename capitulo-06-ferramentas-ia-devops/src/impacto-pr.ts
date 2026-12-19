// src/impacto-pr.ts
export interface ArquivoMudado { caminho: string; adicoes: number; remocoes: number }

export function classificarRisco(arquivos: ArquivoMudado[]) {
  const total = arquivos.reduce((s, a) => s + a.adicoes + a.remocoes, 0);
  const sinais: string[] = []; let pontos = 0;
  const toca = (re: RegExp) => arquivos.some(a => re.test(a.caminho));
  if (toca(/(^|\/)(Dockerfile|docker-compose|\.github\/workflows|\.gitlab-ci|Jenkinsfile)/)) { pontos += 3; sinais.push('Altera build/pipeline'); }
  if (toca(/\.(tf|tfvars)$|(^|\/)(helm|k8s|manifests)\//)) { pontos += 3; sinais.push('Altera infraestrutura'); }
  if (toca(/(migrations?|schema)\b/i)) { pontos += 3; sinais.push('Altera banco de dados/migração'); }
  if (toca(/(auth|login|permission|secret|crypto)/i)) { pontos += 2; sinais.push('Toca em autenticação/segurança'); }
  if (toca(/package(-lock)?\.json$|pnpm-lock|yarn\.lock|requirements\.txt|go\.mod/)) { pontos += 1; sinais.push('Altera dependências'); }
  if (total > 800) { pontos += 2; sinais.push(`Mudança grande (${total} linhas)`); }
  const semTeste = arquivos.some(a => /src\//.test(a.caminho)) && !arquivos.some(a => /(test|spec)/i.test(a.caminho));
  if (semTeste) { pontos += 2; sinais.push('Código alterado sem testes'); }
  return { nivel: pontos >= 6 ? 'alto' : pontos >= 3 ? 'médio' : 'baixo', pontos, sinais };
}
