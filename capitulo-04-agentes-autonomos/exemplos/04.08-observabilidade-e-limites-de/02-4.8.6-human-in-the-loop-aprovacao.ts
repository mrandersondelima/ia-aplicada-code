export type Aprovador = (c: ToolCall, resumo: string) => Promise<boolean>;

// No terminal (para estudo):
import readline from 'node:readline/promises';
export const aprovadorTerminal: Aprovador = async (c, resumo) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const r = (await rl.question(`Aprovar? ${resumo}\n${JSON.stringify(c.args)} [s/N] `)).trim().toLowerCase();
  rl.close(); return r === 's';
};

// Em testes:
export const sempreNega: Aprovador = async () => false;
