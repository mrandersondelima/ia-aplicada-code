import { DatabaseSync } from 'node:sqlite';   // Node 22+
const db = new DatabaseSync('vendas.db', { readOnly: true });

const Args = z.object({ mes: z.string().regex(/^\d{4}-\d{2}$/, 'Formato AAAA-MM') });
export const vendasDoMes: Ferramenta<typeof Args> = {
  nome: 'vendas-do-mes',
  descricao: 'Total de vendas e número de pedidos de um mês (AAAA-MM). Somente leitura.',
  args: Args,
  async executar({ mes }) {
    const l: any = db.prepare("SELECT COUNT(*) AS n, COALESCE(SUM(total_centavos),0) AS t FROM pedidos WHERE substr(criado_em,1,7) = ?").get(mes);
    return `${l.n} pedidos, total R$ ${(l.t / 100).toFixed(2)}`;
  }
};
