// src/ia.ts
import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai';

const app = initializeApp({ /* firebaseConfig do seu projeto */ });

// Desenvolvimento local: habilite o token de depuração ANTES de initializeAppCheck
// (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;   // copie o token do console do navegador e registre-o no Firebase
initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider('SUA_SITE_KEY'),   // provedor de produção: confira opções na documentação
  isTokenAutoRefreshEnabled: true
});

const ai = getAI(app, { backend: new GoogleAIBackend() });
export const modelo = getGenerativeModel(ai, {
  model: 'gemini-3.5-flash',                       // confirme o modelo disponível na documentação
  systemInstruction: 'Você é o assistente da Loja Café. Responda em português e em até 5 frases.',
  generationConfig: { maxOutputTokens: 400, temperature: 0.4 }
});
