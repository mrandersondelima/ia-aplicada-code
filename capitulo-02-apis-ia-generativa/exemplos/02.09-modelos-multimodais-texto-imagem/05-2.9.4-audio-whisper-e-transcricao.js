import fs from 'node:fs';

const t = await openai.audio.transcriptions.create({
  file: fs.createReadStream('reuniao.mp3'),
  model: 'gpt-transcribe',
  language: 'pt',                       // ajuda na precisão e velocidade
  response_format: 'verbose_json',      // inclui segmentos com tempo
  timestamp_granularities: ['segment'],
});
console.log(t.text);
for (const s of t.segments) console.log(`[${s.start.toFixed(1)}s] ${s.text}`);
