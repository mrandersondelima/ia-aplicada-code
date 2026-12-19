import { modelo } from './ia';

export async function perguntar(texto: string, aoReceber: (parcial: string) => void) {
  const resultado = await modelo.generateContentStream(texto);
  let acumulado = '';
  for await (const parte of resultado.stream) {
    acumulado += parte.text();
    aoReceber(acumulado);                       // atualiza a tela a cada pedaço
  }
  return acumulado;
}

// conversa com memória de curto prazo
const chat = modelo.startChat({ history: [] });
const r = await chat.sendMessage('Qual café vocês recomendam para filtrado?');
console.log(r.response.text());
