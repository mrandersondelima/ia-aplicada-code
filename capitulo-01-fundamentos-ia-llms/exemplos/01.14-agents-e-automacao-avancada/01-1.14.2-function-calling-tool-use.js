const ferramentas = [{
  type: 'function',
  function: {
    name: 'consultar_clima',
    description: 'Retorna a temperatura atual de uma cidade',
    parameters: {
      type: 'object',
      properties: { cidade: { type: 'string', description: 'Ex.: Fortaleza' } },
      required: ['cidade'],
    },
  },
}];
