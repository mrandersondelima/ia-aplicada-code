// bot.mjs — núcleo independente de canal
import OpenAI from 'openai';
import fs from 'node:fs';

const openai = new OpenAI();
const historicos = new Map();   // por conversa; em produção: Redis/banco, com limite e resumo (seção 2.4.5)

async function normalizar(msg) {
  // msg: { tipo: 'texto'|'audio'|'imagem'|'video'|'pdf', texto?, caminho?, legenda? }
  switch (msg.tipo) {
    case 'texto':
      return [{ type: 'text', text: msg.texto }];
    case 'audio': {
      const t = await openai.audio.transcriptions.create({
        file: fs.createReadStream(msg.caminho), model: 'gpt-transcribe', language: 'pt' });
      return [{ type: 'text', text: `(áudio transcrito) ${t.text}` }];
    }
    case 'imagem': {
      const b64 = fs.readFileSync(msg.caminho).toString('base64');
      return [
        ...(msg.legenda ? [{ type: 'text', text: msg.legenda }] : []),
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${b64}`, detail: 'auto' } },
      ];
    }
    case 'video': {
      const resumo = await analisarVideo(msg.caminho);          // 10.2
      return [{ type: 'text', text: `(vídeo analisado)\n${resumo}\n${msg.legenda ?? ''}` }];
    }
    default:
      throw new Error(`tipo não suportado: ${msg.tipo}`);
  }
}

export async function responder(conversaId, msg) {
  const partes = await normalizar(msg);
  const hist = historicos.get(conversaId) ?? [{ role: 'system', content:
    'Você é o assistente da loja X. Responda em português, em no máximo 4 frases. ' +
    'Se receber a foto de um produto com defeito, descreva o problema e peça o número do pedido.' }];
  hist.push({ role: 'user', content: partes });

  const r = await openai.chat.completions.create({ model: 'gpt-6-luna', messages: hist, max_tokens: 400 });
  const resposta = r.choices[0].message.content;
  hist.push({ role: 'assistant', content: resposta });
  historicos.set(conversaId, hist.slice(-12));            // janela de histórico

  return resposta;
}

// Resposta em áudio (opcional): quando o usuário enviou áudio, devolva áudio.
export async function falar(texto) {
  const a = await openai.audio.speech.create({ model: 'gpt-4o-mini-tts', voice: 'alloy', input: texto });
  return Buffer.from(await a.arrayBuffer());
}
