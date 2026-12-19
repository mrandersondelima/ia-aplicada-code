// dentro do loop do agente, antes de chamar o LLM
let ctx = truncarResultados(msgs);
if (tokensMsgs(ctx) > LIMITE_SOFT) ctx = await costurar(llm, ctx);
const r = await llm.chat(ctx, tools.specs());
