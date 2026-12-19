// variáveis e funções
const nome = 'Ana';
const saudacao = (n: string): string => `Olá, ${n}!`;

// objetos e arrays
type Produto = { id: number; nome: string; preco: number };
const itens: Produto[] = [{ id: 1, nome: 'Café', preco: 12.5 }, { id: 2, nome: 'Pão', preco: 4 }];
const total = itens.reduce((s, p) => s + p.preco, 0);      // 16.5
const caros = itens.filter(p => p.preco > 10).map(p => p.nome); // ['Café']

// assíncrono: buscar dados
async function carregar(): Promise<Produto[]> {
  const r = await fetch('/api/produtos');
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}
