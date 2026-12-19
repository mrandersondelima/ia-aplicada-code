export const estimarTokens = (texto: string) => Math.ceil(texto.length / 4);   // aprox. para textos em português/inglês
export const tokensMsgs = (m: Msg[]) => m.reduce((s, x) => s + estimarTokens(x.content) + 4, 0);
