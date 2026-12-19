// scripts/verificar-arquitetura.ts
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export interface Violacao { arquivo: string; regra: string; detalhe: string }

const SDKS_PROIBIDOS = [/from ['"](openai|@anthropic-ai\/sdk|@google\/genai|@google\/generative-ai)['"]/];
const PADRAO_CHAVE = /\b(sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,})\b/;

function listar(dir: string): string[] {
  return readdirSync(dir).flatMap(n => {
    const p = join(dir, n);
    if (n === 'node_modules' || n.startsWith('.')) return [];
    return statSync(p).isDirectory() ? listar(p) : /\.(ts|js|json|yaml|yml)$/.test(n) ? [p] : [];
  });
}

/** `texto` e `arquivo` são parâmetros para permitir testar a regra sem tocar no disco. */
export function verificarArquivo(arquivo: string, texto: string): Violacao[] {
  const v: Violacao[] = [];
  const ehAdaptador = arquivo.endsWith('plataforma/adaptadores.ts');
  if (!ehAdaptador && arquivo.endsWith('.ts') && SDKS_PROIBIDOS.some(r => r.test(texto)))
    v.push({ arquivo, regra: 'acoplamento', detalhe: 'SDK de provedor importado fora de plataforma/adaptadores.ts' });
  if (arquivo.includes('/produto/') && /from ['"][^'"]*plataforma\/(?!contrato|politicas)[^'"]*['"]/.test(texto))
    v.push({ arquivo, regra: 'camadas', detalhe: 'produto importa a plataforma por dentro; use as interfaces do kit' });
  if (PADRAO_CHAVE.test(texto)) v.push({ arquivo, regra: 'segredos', detalhe: 'possível chave de API no código' });
  return v;
}

export function verificarProjeto(raiz: string): Violacao[] {
  return listar(raiz).flatMap(f => verificarArquivo(relative(raiz, f).replaceAll('\\', '/'), readFileSync(f, 'utf8')));
}

// Uso em CI: tsx scripts/verificar-arquitetura.ts  (saída diferente de zero quebra o pipeline)
if (process.argv[1]?.endsWith('verificar-arquitetura.ts')) {
  const v = verificarProjeto(process.argv[2] ?? 'src');
  for (const x of v) console.error(`[${x.regra}] ${x.arquivo}: ${x.detalhe}`);
  process.exit(v.length ? 1 : 0);
}
