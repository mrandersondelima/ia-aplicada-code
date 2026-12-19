import { readFile } from 'node:fs/promises';

const casos = JSON.parse(await readFile('casos.json', 'utf8'));
// [{ "entrada": "...", "esperado": "urgente" }, ...]

let acertos = 0; const erros = [];
for (const c of casos) {
  const { texto } = await gerar('openai', { modelo: M, temperatura: 0,
    system: 'Classifique em: urgente, normal, baixa. Responda só com a palavra.', prompt: c.entrada });
  const ok = texto.trim().toLowerCase() === c.esperado;
  if (ok) acertos++; else erros.push({ ...c, obtido: texto });
}
console.log(`Acurácia: ${(100 * acertos / casos.length).toFixed(1)}%`);
console.table(erros);
