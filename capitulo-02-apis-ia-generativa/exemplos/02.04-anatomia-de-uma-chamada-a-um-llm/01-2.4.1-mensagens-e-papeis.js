const historico = [{ role: 'system', content: 'Você é um tutor de JavaScript.' }];

async function conversar(textoUsuario) {
  historico.push({ role: 'user', content: textoUsuario });
  const r = await openai.chat.completions.create({ model: MODELO, messages: historico });
  const resposta = r.choices[0].message;
  historico.push(resposta);                 // guarda a resposta no histórico
  return resposta.content;
}

await conversar('O que é uma closure?');
await conversar('Dê um exemplo mais simples.');  // "mais simples" só faz sentido por causa do histórico
