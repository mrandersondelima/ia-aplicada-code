export const PROMPT_REACT = `Você resolve tarefas em ciclos. A cada ciclo:
1) escreva em UMA frase o que você sabe e o que falta (Pensamento);
2) se faltar informação, chame UMA ferramenta (Ação);
3) leia o resultado (Observação) e repita.
Se a ferramenta retornar ERRO, corrija os argumentos ou tente outra abordagem; não repita a mesma chamada com os mesmos argumentos.
Quando tiver a resposta, responda de forma final e cite de onde veio cada dado.`;

// uso: rodarAgente(llm, tools, objetivo, { sistema: PROMPT_REACT })
