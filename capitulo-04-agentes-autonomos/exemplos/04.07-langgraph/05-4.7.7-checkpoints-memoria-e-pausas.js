import { MemorySaver } from '@langchain/langgraph';

const agente = new StateGraph(Estado) /* ...nós e arestas... */ .compile({ checkpointer: new MemorySaver() });

const cfg = { configurable: { thread_id: 'conversa-42' } };
await agente.invoke({ msgs: [{ role: 'user', content: 'Oi, sou a Ana' }] }, cfg);
await agente.invoke({ msgs: [{ role: 'user', content: 'Qual é o meu nome?' }] }, cfg);   // mesmo thread: continua
