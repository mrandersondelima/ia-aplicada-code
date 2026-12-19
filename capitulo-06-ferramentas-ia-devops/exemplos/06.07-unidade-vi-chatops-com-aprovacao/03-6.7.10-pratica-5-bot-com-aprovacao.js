// esqueleto com Bolt (confira a documentação da versão instalada: @slack/bolt)
import bolt from '@slack/bolt';
const app = new bolt.App({ token: process.env.SLACK_BOT_TOKEN, signingSecret: process.env.SLACK_SIGNING_SECRET });

app.command('/ops', async ({ command, ack, respond }) => {
  await ack();                                                   // responde dentro de 3 s
  try {
    const papel = await papelDoUsuario(command.user_id);          // consulta ao seu IdP/tabela de papéis
    const cmd = interpretarLiteral(command.text);
    const d = decidir(papel, cmd);
    if (d.tipo === 'negado') { await auditoria.registrar({ evento: 'negado', por: command.user_id, motivo: d.motivo }); return void respond({ response_type: 'ephemeral', text: `⛔ ${d.motivo}` }); }
    if (d.tipo === 'direto') return void respond(await investigar(cmd));
    const plano = await planejar(cmd, command.user_id, cluster);
    await aprovacoes.abrir(plano, d.aprovadores, d.expiraEmMin);
    await respond({ response_type: 'in_channel', blocks: blocosDeAprovacao(plano) });
  } catch (e) { await respond({ response_type: 'ephemeral', text: `Erro: ${(e as Error).message}` }); }
});

app.action('aprovar', async ({ action, body, ack, respond }) => {
  await ack();
  try { const saida = await aprovacoes.aprovar((action as any).value, body.user.id, await papelDoUsuario(body.user.id)); await respond(`✅ Executado: ${saida}`); }
  catch (e) { await respond({ response_type: 'ephemeral', text: `⛔ ${(e as Error).message}` }); }
});
