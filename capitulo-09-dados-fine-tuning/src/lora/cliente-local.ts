// src/lora/cliente-local.ts
export interface ModeloChat { nome: string; chat(msgs: { role: 'system' | 'user' | 'assistant'; content: string }[]): Promise<{ conteudo: string; tokensEntrada: number; tokensSaida: number }> }

/** Cliente para qualquer servidor com API compatível com /v1/chat/completions. `modelo` pode ser o nome do adaptador. */
export function modeloCompativelOpenAI(o: { urlBase: string; modelo: string; chave?: string; tempoLimiteMs?: number }): ModeloChat {
  return { nome: o.modelo, async chat(msgs) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), o.tempoLimiteMs ?? 30_000);
    try {
      const resp = await fetch(`${o.urlBase.replace(/\/$/, '')}/v1/chat/completions`, {
        method: 'POST', signal: ctl.signal,
        headers: { 'content-type': 'application/json', ...(o.chave ? { authorization: `Bearer ${o.chave}` } : {}) },
        body: JSON.stringify({ model: o.modelo, messages: msgs, temperature: 0 })
      });
      if (!resp.ok) throw new Error(`Servidor respondeu ${resp.status}`);
      const j = (await resp.json()) as { choices: { message: { content: string } }[]; usage?: { prompt_tokens: number; completion_tokens: number } };
      return { conteudo: j.choices[0]?.message.content ?? '', tokensEntrada: j.usage?.prompt_tokens ?? 0, tokensSaida: j.usage?.completion_tokens ?? 0 };
    } finally { clearTimeout(t); }
  } };
}
