const r = await ai.models.generateContent({
  model: MODELO_GEMINI,
  contents: [
    { inlineData: { mimeType: 'image/jpeg', data: bytes.toString('base64') } },
    { text: 'Descreva a imagem e liste os objetos visíveis.' },
  ],
});
console.log(r.text);
