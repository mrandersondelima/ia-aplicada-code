const img = await openai.images.generate({
  model: 'gpt-image-1', prompt: 'Logotipo minimalista de uma cafeteria chamada Aroma, tons de marrom, fundo branco',
  size: '1024x1024',
});
await fs.promises.writeFile('logo.png', Buffer.from(img.data[0].b64_json, 'base64'));
