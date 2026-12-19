// src/projeto/cli.ts
import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { modeloCompativelOpenAI } from '../lora/cliente-local.js';
import { atender, type Ferramentas } from './assistente.js';
import { PROMPT_REDATOR } from './prompts.js';

const SYSTEM_EXTRATOR = 'Extraia os campos da mensagem do cliente e responda apenas com JSON: {"tipo","pedido","urgencia"}.';

// Ferramentas de demonstração (em produção, chamariam o sistema de pedidos)
const ferramentas: Ferramentas = {
  async consultarPedido(numero) { return numero === '123456' ? { numero, status: 'enviado', previsao: '22/12' } : null; },
  politica(tipo) { return tipo === 'troca' ? 'Trocas em até 30 dias com o produto sem uso.' : null; }
};

const extrator = modeloCompativelOpenAI({ urlBase: process.env.EXTRATOR_URL ?? 'http://localhost:8000', modelo: process.env.EXTRATOR_MODELO ?? 'extrator-v1', chave: process.env.EXTRATOR_CHAVE });
const redator = modeloCompativelOpenAI({ urlBase: process.env.REDATOR_URL ?? 'http://localhost:8000', modelo: process.env.REDATOR_MODELO ?? 'redator', chave: process.env.REDATOR_CHAVE });

const rl = readline.createInterface({ input: stdin, output: stdout });
for (;;) {
  const texto = (await rl.question('Cliente> ')).trim();
  if (!texto || texto === 'sair') break;
  const t0 = Date.now();
  const r = await atender({ extrator, redator, ferramentas, promptExtrator: SYSTEM_EXTRATOR, promptRedator: PROMPT_REDATOR }, texto);
  console.log('Loja Mais> ' + r.resposta);
  console.log(`[${Date.now() - t0} ms | tipo=${r.extracao?.tipo ?? '-'} | escalado=${r.escalado}${r.motivo ? ' (' + r.motivo + ')' : ''}]`);
}
rl.close();
