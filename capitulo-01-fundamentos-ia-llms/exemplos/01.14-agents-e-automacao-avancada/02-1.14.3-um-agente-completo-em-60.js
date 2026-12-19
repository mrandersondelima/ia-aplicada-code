import 'dotenv/config';
import OpenAI from 'openai';

const openai = new OpenAI();

// 1. Ferramentas reais (código seu)
const implementacoes = {
  consultar_clima: async ({ cidade }) => {
    const geo = await (await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cidade)}&count=1`)).json();
    const { latitude, longitude } = geo.results[0];
    const clima = await (await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`)).json();
    return { cidade, temperatura_c: clima.current.temperature_2m };
  },
  calcular: async ({ expressao }) => {
    if (!/^[0-9+\-*/().\s]+$/.test(expressao)) return { erro: 'expressão inválida' };
    return { resultado: Function(`"use strict"; return (${expressao})`)() };
  },
};

const schemas = [
  { type: 'function', function: { name: 'consultar_clima', description: 'Temperatura atual de uma cidade',
    parameters: { type: 'object', properties: { cidade: { type: 'string' } }, required: ['cidade'] } } },
  { type: 'function', function: { name: 'calcular', description: 'Avalia uma expressão aritmética',
    parameters: { type: 'object', properties: { expressao: { type: 'string' } }, required: ['expressao'] } } },
];

// 2. O laço do agente
async function agente(objetivo, maxPassos = 8) {            // limite evita laços infinitos
  const mensagens = [
    { role: 'system', content: 'Você é um assistente que usa ferramentas quando necessário. Seja conciso.' },
    { role: 'user', content: objetivo },
  ];

  for (let passo = 1; passo <= maxPassos; passo++) {
    const r = await openai.chat.completions.create({
      model: 'gpt-6-luna', messages: mensagens, tools: schemas,
    });
    const msg = r.choices[0].message;
    mensagens.push(msg);

    if (!msg.tool_calls?.length) return msg.content;           // terminou

    for (const chamada of msg.tool_calls) {
      const args = JSON.parse(chamada.function.arguments);
      console.log(`passo ${passo}: ${chamada.function.name}`, args);
      let resultado;
      try { resultado = await implementacoes[chamada.function.name](args); }
      catch (e) { resultado = { erro: String(e) }; }          // o erro volta ao modelo
      mensagens.push({ role: 'tool', tool_call_id: chamada.id, content: JSON.stringify(resultado) });
    }
  }
  return 'Parei: limite de passos atingido.';
}

console.log(await agente('Qual a temperatura em Fortaleza agora, em Fahrenheit?'));
