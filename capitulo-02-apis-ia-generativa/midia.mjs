// midia.mjs — pipeline: vídeo -> áudio -> transcrição + frames -> descrição -> resumo
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import OpenAI from 'openai';

const sh = promisify(execFile);
const openai = new OpenAI();

export async function analisarVideo(video, { cadaSegundos = 10, maxFrames = 12 } = {}) {
  const dir = await fs.mkdtemp('/tmp/video-');

  // 1. áudio e frames com ffmpeg
  await sh('ffmpeg', ['-y', '-i', video, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '48k', `${dir}/audio.mp3`]);
  await sh('ffmpeg', ['-y', '-i', video, '-vf', `fps=1/${cadaSegundos},scale=768:-1`, '-frames:v', String(maxFrames), `${dir}/f_%03d.jpg`]);

  // 2. transcrição com tempo
  const t = await openai.audio.transcriptions.create({
    file: (await import('node:fs')).createReadStream(`${dir}/audio.mp3`),
    model: 'gpt-transcribe', /* confira no modelo vigente o suporte a verbose_json e timestamps */ response_format: 'verbose_json', timestamp_granularities: ['segment'], language: 'pt',
  });
  const fala = t.segments.map(s => `[${Math.floor(s.start)}s] ${s.text.trim()}`).join('\n');

  // 3. frames em ordem, com seu instante
  const arquivos = (await fs.readdir(dir)).filter(f => f.startsWith('f_')).sort();
  const partesImagem = [];
  for (const [i, nome] of arquivos.entries()) {
    const b64 = (await fs.readFile(`${dir}/${nome}`)).toString('base64');
    partesImagem.push({ type: 'text', text: `Frame em ${i * cadaSegundos}s:` });
    partesImagem.push({ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${b64}`, detail: 'low' } });
  }

  // 4. síntese
  const r = await openai.chat.completions.create({
    model: 'gpt-6-luna', temperature: 0.2,
    messages: [
      { role: 'system', content: 'Você resume vídeos combinando o que é dito e o que é mostrado. Não invente o que não aparece.' },
      { role: 'user', content: [
        { type: 'text', text: `Transcrição com tempos:\n${fala}\n\nAgora os frames:` },
        ...partesImagem,
        { type: 'text', text: 'Entregue: (1) resumo em 3 frases; (2) linha do tempo com mm:ss e tópico; (3) ações pendentes citadas.' },
      ] },
    ],
  });
  await fs.rm(dir, { recursive: true, force: true });
  return r.choices[0].message.content;
}
