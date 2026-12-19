const stream = await openai.chat.completions.create({
  model: MODELO, stream: true,
  messages: [{ role: 'user', content: 'Conte até 10 devagar, com uma frase por número.' }],
});
for await (const pedaco of stream) {
  process.stdout.write(pedaco.choices[0]?.delta?.content ?? '');
}
