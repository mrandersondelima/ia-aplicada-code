// recomendação por sessão: média dos vetores dos itens vistos
const media = (vs: number[][]) => vs[0].map((_, i) => vs.reduce((s, v) => s + v[i], 0) / vs.length);
async function recomendar(indice: IndiceSemantico<{ id: string; texto: string }>, vistos: string[], k = 5) {
  // ... obtenha os vetores dos itens vistos e use `media` como consulta; exclua os já vistos
}
