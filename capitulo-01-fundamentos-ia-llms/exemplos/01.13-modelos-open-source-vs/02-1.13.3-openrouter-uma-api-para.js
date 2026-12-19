const escolherModelo = tarefa =>
  tarefa.complexidade === 'alta' ? 'anthropic/claude-sonnet-5.5' : 'openai/gpt-6-luna';
