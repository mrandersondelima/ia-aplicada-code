// uso integrado
const licoes = await mem.buscar(usuario, objetivo, 3);
const sistema = PROMPT_REACT + (licoes.length ? `\n\nLições de tarefas anteriores (use com crítica, podem não se aplicar):\n${licoes.map(l => '- ' + l.texto).join('\n')}` : '');
const r = await rodarAgente(llm, tools, objetivo, { sistema });
await registrarEpisodio(llm, mem, usuario, objetivo, JSON.stringify(r.historico.slice(-6)), r.motivo === 'concluido');
