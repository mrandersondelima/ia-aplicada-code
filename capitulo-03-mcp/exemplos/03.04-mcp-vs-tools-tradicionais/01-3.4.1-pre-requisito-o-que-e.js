// Tool tradicional: definida e executada dentro do seu app
const tools = [{
  name: 'buscar_cliente',
  description: 'Busca cliente por e-mail',
  input_schema: { type: 'object', properties: { email: { type: 'string' } }, required: ['email'] }
}];
// ... você envia `tools` ao provedor, recebe a intenção e executa buscarCliente() no seu processo.
