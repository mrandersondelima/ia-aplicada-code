// uso
import { resumir } from './prompts/resumir.v2.mjs';
const r = await gerar('openai', {
  modelo: M, system: resumir.system,
  prompt: resumir.usuario({ publico: 'diretoria', maxPalavras: 80, texto }),
});
