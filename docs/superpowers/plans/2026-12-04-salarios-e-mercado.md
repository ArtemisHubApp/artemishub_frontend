# Tela Salários & Mercado: plano

**Issue:** #25 (S2, R2). **Spec:** `docs/superpowers/specs/2026-12-04-salarios-e-mercado-design.md`. Depende de artemishub_backend#44 e artemishub_agents#103.

## Tarefa 1: regras de domínio
`src/dominio/mercado.ts`: `lerReais`, `mascararReais`, `formatarReais`, `escala`, `ancoraDaEtiqueta`, `rotulosQueCabem`, `veredito`, `comPreposicao`, `comArtigo`, `diferencaEntreMulheresEHomens`.
- [x] `src/dominio/mercado.test.ts` com os casos da spec (R$ 2.000, 2.500, 4.000, 9.000 e 50.000 na faixa 3.900/4.800/6.200; cinco regiões do veredito), visto falhar antes.

## Tarefa 2: contrato, porta e adaptador
- [x] `contratos/openapi.json` copiado do backend#44 e `npm run tipos`.
- [x] `api.ocupacoes` e `api.faixa` no cliente; `PortaMercado`, `MercadoProvider`, `criarMercadoHttp`; provider em `main.tsx` e em `testes/montar.tsx`.

## Tarefa 3: tela
- [x] `src/ui/telas/Mercado.test.tsx` (perfil preenche cargo e estado; máscara e salário fora das requisições; busca por teclado; troca de estado; queda para o Brasil; sem dados; falha e tentar de novo; mulheres e homens; barra leva ao Oráculo; sem cargo; axe), visto falhar antes.
- [x] `useFaixaDeMercado`, `useOcupacoes`, `CampoDeCargo`, `GraficoDaFaixa`, `SeuSalario`, `BarraDeNegociacao`, `MulheresEHomens`, `Mercado`; tokens `faixa-meio` e `faixa-fim`.
- [x] Aba deixa de ser "em breve"; testes de navegação ajustados.
- [x] Rótulo do alvo II: "Receber um salário justo".
- [x] README; conferência visual em 1440 e 375 px.
