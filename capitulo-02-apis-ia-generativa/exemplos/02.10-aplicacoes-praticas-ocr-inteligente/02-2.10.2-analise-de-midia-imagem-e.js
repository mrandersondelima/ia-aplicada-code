const CatalogoSchema = {
  type: 'object', additionalProperties: false,
  required: ['aprovada', 'motivo_reprovacao', 'categoria', 'cores', 'titulo_sugerido', 'texto_alternativo'],
  properties: {
    aprovada: { type: 'boolean' },
    motivo_reprovacao: { type: ['string', 'null'] },
    categoria: { type: 'string', enum: ['roupas', 'calcados', 'eletronicos', 'casa', 'outros'] },
    cores: { type: 'array', items: { type: 'string' } },
    titulo_sugerido: { type: 'string' },
    texto_alternativo: { type: 'string' },
  },
};
// chamada: igual à de lerRecibo, mudando system, schema e pergunta.
