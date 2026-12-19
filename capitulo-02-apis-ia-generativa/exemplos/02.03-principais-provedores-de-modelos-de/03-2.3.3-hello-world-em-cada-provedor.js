import { GoogleGenAI } from '@google/genai';

const MODELO = 'gemini-3.5-flash';            // confira o nome atual
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const r = await ai.models.generateContent({
  model: MODELO,
  contents: 'O que é um token? Responda em português, de forma concisa.',
  config: { systemInstruction: 'Você é um professor claro.', temperature: 0.3 },
});
console.log(r.text);
console.log(r.usageMetadata);
