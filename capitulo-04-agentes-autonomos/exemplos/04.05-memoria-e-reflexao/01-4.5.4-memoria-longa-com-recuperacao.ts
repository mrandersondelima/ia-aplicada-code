export function ferramentasDeMemoria(mem: MemoriaLonga, usuario: string): Ferramenta<any>[] {
  return [
    { nome: 'lembrar', descricao: 'Guarda um fato duradouro e útil sobre o usuário ou projeto. Não guarde senhas nem dados sensíveis.',
      args: z.object({ fato: z.string().min(5).max(300) }),
      executar: async ({ fato }: any) => { const f = await mem.lembrar(usuario, fato); return `Guardado (${f.id.slice(0, 8)}).`; } },
    { nome: 'buscar-memoria', descricao: 'Busca fatos guardados relevantes para uma consulta.',
      args: z.object({ consulta: z.string().min(3) }),
      executar: async ({ consulta }: any) => (await mem.buscar(usuario, consulta)).map(f => `- ${f.texto}`).join('\n') || 'Nada relevante.' }
  ];
}
