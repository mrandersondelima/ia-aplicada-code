// src/dados/preparar.ts
import { lerJSONL, escreverJSONL } from './jsonl.js';
import { normalizarTexto, removerCitacaoEAssinatura, dentroDoTamanho } from './limpeza.js';
import { mascararPII } from './pii.js';
import { deduplicar } from './dedup.js';
import { distribuicao, limitarPorClasse } from './balanceamento.js';
import { dividir } from './divisao.js';
import { auditar, vazamento } from './auditoria.js';
import { escreverManifesto } from './manifesto.js';
import { ExemploChat } from './esquema.js';

interface Bruta { id: string; clienteId: string; texto: string; tipo: string; pedido: string | null; urgencia: 'baixa' | 'media' | 'alta' }
export const SYSTEM = 'Extraia os campos da mensagem do cliente e responda apenas com JSON: {"tipo","pedido","urgencia"}.';

export const paraExemplo = (m: Bruta & { texto: string }): ExemploChat => ({
  messages: [
    { role: 'system', content: SYSTEM }, { role: 'user', content: m.texto },
    { role: 'assistant', content: JSON.stringify({ tipo: m.tipo, pedido: m.pedido, urgencia: m.urgencia }) }   // ordem de campos fixa
  ]
});

export async function preparar(entrada: string, saidaDir: string, tetoPorClasse = 200) {
  const lidas: Bruta[] = [];
  for await (const l of lerJSONL<Bruta>(entrada)) if ('valor' in l) lidas.push(l.valor);

  const limpas = lidas
    .map(m => ({ ...m, texto: mascararPII(removerCitacaoEAssinatura(normalizarTexto(m.texto))).texto }))   // PII primeiro nos dados que seguem adiante
    .filter(m => dentroDoTamanho(m.texto, 3, 600));
  const { mantidos } = deduplicar(limpas, m => m.texto, 0.85);

  const partes = dividir(mantidos, m => m.clienteId);                       // divide ANTES de balancear: o teste mantém a distribuição real
  const treino = limitarPorClasse(partes.treino, m => m.tipo, tetoPorClasse);   // balanceia só o treino

  const conjuntos = { treino: treino.map(paraExemplo), validacao: partes.validacao.map(paraExemplo), teste: partes.teste.map(paraExemplo) };
  const vaz = vazamento(conjuntos.treino, conjuntos.teste);
  if (vaz.length) throw new Error(`Vazamento entre treino e teste: ${vaz.length} exemplos`);

  const arquivos = [];
  for (const [nome, ex] of Object.entries(conjuntos)) {
    const caminho = `${saidaDir}/${nome}.jsonl`;
    const rel = auditar(ex, 4000); if (rel.invalidos.length) throw new Error(`Exemplos inválidos em ${nome}`);
    arquivos.push({ nome: `${nome}.jsonl`, caminho, linhas: await escreverJSONL(caminho, ex) });
  }
  await escreverManifesto(`${saidaDir}/manifesto.json`, arquivos, { versao: 'v1', tetoPorClasse, limiarDedup: 0.85, distTreino: distribuicao(treino, m => m.tipo) });
  return arquivos;
}
