// tipos básicos e interfaces
interface Cliente { id: number; nome: string; plano?: 'free' | 'pro' }

// funções assíncronas
async function buscar(id: number): Promise<Cliente> {
  const r = await fetch(`https://api.exemplo.com/clientes/${id}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()) as Cliente;
}
