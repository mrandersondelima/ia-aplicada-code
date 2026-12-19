// src/simulacao/exemplo.ts
import { CENARIO_LOJA } from './modelo.js';
import { cascata, roteador, unico, VERIFICADOR_PERFEITO, type Estrategia } from './estrategias.js';
import { relatorio, simular, equilibrio } from './simular.js';

const SEMENTE = 42, CUSTO_ERRO = 0.8;
const estrategias: [string, Estrategia, number][] = [
  ['só pequeno', unico('pequeno'), 0],
  ['só médio', unico('medio'), 0],
  ['só grande', unico('grande'), 0],
  ['roteador ideal', roteador({ subestima: 0, superestima: 0 }), 0],
  ['roteador 20% subestima', roteador({ subestima: 0.2, superestima: 0 }), 0],
  ['cascata perfeita (indep.)', cascata({ verificador: VERIFICADOR_PERFEITO }), 0],
  ['cascata perfeita (correl.)', cascata({ verificador: VERIFICADOR_PERFEITO }), 1],
  ['cascata realista (correl. 0,5)', cascata({ verificador: { aceitaBoa: 0.93, aceitaRuim: 0.25 } }), 0.5]
];
const resultados = estrategias.map(([nome, e, rho]) => simular(nome, e, CENARIO_LOJA, SEMENTE, rho));
console.log(relatorio(resultados, CUSTO_ERRO));
console.log('Equilíbrio médio x grande:', equilibrio(resultados[1], resultados[2]).toFixed(2));
