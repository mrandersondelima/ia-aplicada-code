// src/provedores.ts  (Node 22+, fetch nativo)
export interface Msg { role: 'user' | 'assistant'; content: string }

// 1) Anthropic: Messages API
export async function anthropic(sistema: string, msgs: Msg[], modelo = process.env.MODELO_ANTHROPIC ?? 'claude-sonnet-5-5') {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY!, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: modelo, max_tokens: 1024, system: sistema, messages: msgs })
  });
  if (!r.ok) throw new Error(`Anthropic HTTP ${r.status}`);
  const j: any = await r.json();
  return j.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('');
}

// 2) OpenAI: Chat Completions (a plataforma também oferece a Responses API; confira a recomendada hoje)
export async function openai(sistema: string, msgs: Msg[], modelo = process.env.MODELO_OPENAI!) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify({ model: modelo, messages: [{ role: 'system', content: sistema }, ...msgs] })
  });
  if (!r.ok) throw new Error(`OpenAI HTTP ${r.status}`);
  return ((await r.json()) as any).choices[0].message.content as string;
}

// 3) AWS Bedrock: Converse API, com credenciais IAM (npm i @aws-sdk/client-bedrock-runtime)
import { BedrockRuntimeClient, ConverseCommand } from '@aws-sdk/client-bedrock-runtime';
export async function bedrock(sistema: string, msgs: Msg[], modelId = process.env.BEDROCK_MODEL_ID!) {
  const c = new BedrockRuntimeClient({ region: process.env.AWS_REGION });
  const r = await c.send(new ConverseCommand({
    modelId, system: [{ text: sistema }],
    messages: msgs.map(m => ({ role: m.role, content: [{ text: m.content }] })),
    inferenceConfig: { maxTokens: 1024 }
  }));
  return r.output?.message?.content?.map(b => b.text ?? '').join('') ?? '';
}
