# Projeto: Loja Café (front-end)

## Stack
- TypeScript estrito, Vite, componentes como Web Components (sem frameworks).
- Testes: Vitest + jsdom. Rodar: `npm test`. Verificação de tipos: `npm run typecheck`.

## Regras de UI
- Use SOMENTE variáveis CSS de `src/styles/tokens.css`. Nada de cores literais.
- HTML semântico; todo campo com <label>; foco visível; contraste AA.
- Componentes em `src/components/<nome>/` com `<nome>.ts`, `<nome>.css` e `<nome>.test.ts`.
- Nunca use innerHTML com dados vindos de fora; use textContent.

## Processo
- Antes de codar, descreva o plano em até 5 linhas.
- Após editar, rode `npm run typecheck && npm test` e corrija até passar.
- Não instale dependências novas sem perguntar.
- Nunca edite arquivos fora de `src/` e `test/`.
