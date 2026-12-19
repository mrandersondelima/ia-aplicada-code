// Arrays e métodos funcionais
const notas = [7, 8.5, 6, 9];
const dobro = notas.map(n => n * 2);              // transforma cada item
const aprovadas = notas.filter(n => n >= 7);       // seleciona
const soma = notas.reduce((acc, n) => acc + n, 0); // acumula
const media = soma / notas.length;                 // 7.625

// Objetos e desestruturação
const aluno = { nome: 'Ana', idade: 20 };
const { nome } = aluno;

// Async/await: toda chamada a API de IA é assíncrona
async function buscar() {
  const resp = await fetch('https://exemplo.com/api');
  return await resp.json();
}

// Módulos
import fs from 'node:fs/promises';
