// packages/agent/src/agent.ts   (arquivo que o "adk web" carrega no desenvolvimento)
import { criarAgenteBaseViva } from './agente.js';
import { montarDepsDeDesenvolvimento } from './dev.js'; // usa o armazenamento em memória + um arquivo de exemplos

export const rootAgent = criarAgenteBaseViva('demo', await montarDepsDeDesenvolvimento());
