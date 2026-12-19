import { createUserContent, createPartFromUri } from '@google/genai';

let arquivo = await ai.files.upload({ file: 'aula.mp4', config: { mimeType: 'video/mp4' } });
while (arquivo.state === 'PROCESSING') {          // vídeos precisam terminar o processamento
  await new Promise(r => setTimeout(r, 3000));
  arquivo = await ai.files.get({ name: arquivo.name });
}
if (arquivo.state === 'FAILED') throw new Error('falha ao processar o vídeo');

const r = await ai.models.generateContent({
  model: MODELO_GEMINI,
  contents: createUserContent([
    createPartFromUri(arquivo.uri, arquivo.mimeType),
    'Resuma a aula em tópicos e informe o minuto em que cada tópico começa (mm:ss).',
  ]),
});
console.log(r.text);
