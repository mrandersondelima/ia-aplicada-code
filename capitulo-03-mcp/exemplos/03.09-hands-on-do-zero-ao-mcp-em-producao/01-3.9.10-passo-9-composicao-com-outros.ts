// dentro do handler de 'diagnostico-completo' em ti-mcp
const helpdesk = await clienteMcp('helpdesk', ctx);     // reaproveita a identidade do usuário
const inv = await clienteMcp('inventario', ctx);
const c: any = await helpdesk.callTool({ name: 'listar-chamados', arguments: {} });
const eq: any = await inv.callTool({ name: 'buscar-equipamento', arguments: { patrimonio } });
return { content: [{ type: 'text', text: `${c.content[0].text}\n---\n${eq.content[0].text}` }] };
