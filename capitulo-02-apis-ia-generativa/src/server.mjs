// src/server.mjs
import { config } from './config.mjs';
import { createApp } from './app.mjs';
import { criarClienteLLM } from './llm/cliente.mjs';
import { criarServicoIA } from './servicos/ia.mjs';
import { tickets } from './repos/tickets.mjs';    // seu repositório existente

const servicoIA = criarServicoIA({ llm: criarClienteLLM(), tickets });
createApp({ servicoIA }).listen(config.PORT, () => console.log(`porta ${config.PORT}`));
