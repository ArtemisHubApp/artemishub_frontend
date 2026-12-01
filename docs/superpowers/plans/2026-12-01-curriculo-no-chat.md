# Plano: currículo no chat (artemishub_frontend#17)

Spec: [2026-12-01-curriculo-no-chat-design.md](../specs/2026-12-01-curriculo-no-chat-design.md). Cada passo começa pelo teste que falha e termina com `npm test -- --run` passando.

| Passo | Arquivos | Checagem |
|---|---|---|
| 1. Regras puras e cliente HTTP (multipart, prazo de 120 s, rotas) | `dominio/curriculo.ts`, `adaptadores/api/cliente.ts`, `adaptadores/curriculoHttp.ts` | `dominio/curriculo.test.ts`, `adaptadores/curriculoHttp.test.ts` |
| 2. Envio no chat: clipe, leitura, conferência, guardar e ligar | `aplicacao/curriculo/`, `ui/curriculo/`, `ui/telas/oraculo/` | `ui/telas/Curriculo.envio.test.tsx` |
| 3. Indicador, desligar e a guarda do primeiro envio | `aplicacao/oraculo/` | `ui/telas/Curriculo.conversas.test.tsx` |
| 4. "Meu currículo" em Minha conta | `ui/curriculo/MeuCurriculo.tsx` | `ui/telas/Curriculo.conta.test.tsx` |
| 5. Proxy com multipart e documentação | `testes/proxy.test.ts`, README, AGENTS, design system | `npm run lint && npm run build` num clone limpo |
| 6. Análise dos agentes: convite depois de guardar, "Tentar de novo" na falha e Markdown da análise | `dominio/conversa.ts`, `HistoricoDaConversa.tsx` | `ui/telas/Curriculo.analise.test.tsx`, `TextoFormatado.test.tsx` |

Volta atrás: reverter o PR tira o clipe, o aviso e o bloco; o backend não muda. Currículos já guardados seguem ligados no backend e podem ser apagados por `DELETE /v1/curriculo`.
