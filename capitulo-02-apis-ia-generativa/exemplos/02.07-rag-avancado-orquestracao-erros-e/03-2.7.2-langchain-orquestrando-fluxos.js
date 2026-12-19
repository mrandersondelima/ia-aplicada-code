import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';

const modelo = new ChatOpenAI({ model: 'gpt-6-luna', temperature: 0 });

const prompt = ChatPromptTemplate.fromMessages([
  ['system', 'Você traduz para {idioma}, mantendo o tom {tom}.'],
  ['human', '{texto}'],
]);

const chain = prompt.pipe(modelo).pipe(new StringOutputParser());

console.log(await chain.invoke({ idioma: 'inglês', tom: 'formal', texto: 'Preciso do relatório até sexta.' }));

// streaming e lote com a mesma chain
for await (const parte of await chain.stream({ idioma: 'espanhol', tom: 'casual', texto: 'Bom dia!' }))
  process.stdout.write(parte);
const varios = await chain.batch([{ idioma: 'francês', tom: 'formal', texto: 'Obrigado.' }, { idioma: 'alemão', tom: 'formal', texto: 'Obrigado.' }]);
