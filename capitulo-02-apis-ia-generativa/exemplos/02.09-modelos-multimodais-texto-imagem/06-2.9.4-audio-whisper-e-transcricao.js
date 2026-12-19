const audio = await openai.audio.speech.create({
  model: 'gpt-4o-mini-tts', voice: 'alloy',   // confira modelos e vozes atuais
  input: 'Seu pedido foi enviado e chega amanhã.',
});
await fs.promises.writeFile('aviso.mp3', Buffer.from(await audio.arrayBuffer()));
