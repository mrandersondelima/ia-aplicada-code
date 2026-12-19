import { UIResourceRenderer } from '@mcp-ui/client';

function ResultadoFerramenta({ resource }: { resource: any }) {
  return (
    <UIResourceRenderer
      resource={resource}
      onUIAction={async (acao) => {
        if (acao.type === 'tool') {
          // NUNCA execute cegamente: valide, peça confirmação do usuário e aplique as mesmas regras de autorização
          return confirmarEExecutar(acao.payload.toolName, acao.payload.params);
        }
      }}
    />
  );
}
