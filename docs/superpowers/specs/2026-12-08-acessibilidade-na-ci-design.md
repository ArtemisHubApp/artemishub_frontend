# Acessibilidade na CI: axe e Lighthouse em navegador real

> **Atualização (frontend#54):** a CI também roda o axe e o reflow no WebKit (projetos `safari-celular` e `safari-desktop`). O teclado e o Lighthouse ficam só no Chromium. Safari real, Firefox e aparelho real seguem manuais. Este documento registra o que foi decidido em 08/12/2026.

Issue: [frontend#3](https://github.com/ArtemisHubApp/artemishub_frontend/issues/3). Tamanho S2, risco R1 (CI e testes; nenhum
comportamento do produto muda). Requisitos: RNF-04 (WCAG 2.2 A e AA) e RNF-05 (compatibilidade), métricas de WCAG no PDR.

## Intenção

Hoje o axe roda só no jsdom, que não calcula estilo e por isso não mede contraste, e o Lighthouse nunca foi medido. O PDR pede
nota de acessibilidade ≥ 90 no Lighthouse e nenhum erro crítico no axe. Esta mudança põe as duas medições na CI, contra o build
real, em Chromium, em celular e em desktop, para que uma regressão de acessibilidade reprove o PR.

## Objetivos

- Toda tela passa pelo axe no navegador (regras WCAG 2.0, 2.1 e 2.2 níveis A e AA, com contraste) e reprova o PR com violação
  de impacto `critical` ou `serious`.
- Toda tela tem Lighthouse de acessibilidade ≥ 90; abaixo disso reprova o PR.
- Cada tela é medida em celular (390×844) e desktop (1280×800).
- Verificações de WCAG 2.2 que o axe não cobre bem: primeiro Tab leva ao "Pular para o conteúdo", foco visível, e sem rolagem
  lateral a 320 px (reflow).
- Os relatórios do Lighthouse ficam como artefato do job.
- Documentar a matriz de compatibilidade do RNF-05 (em `artemishub_docs`) e o comando no README e no `AGENTS.md`.

## Fora do escopo e anti-objetivos

- Safari, Firefox e aparelho real: a matriz os marca como teste manual, sem fingir cobertura.
- Validação com usuária de baixa familiaridade digital (critério de aceite da issue): é do grupo, não de código.
- Revisão de linguagem simples: já feita à mão e validada pela autora da issue.
- Não sobe backend nem agentes: o job não pode depender de outro repo nem de segredo.
- Anti-objetivo: um teste flaky que reprove PR sem motivo. Por isso o limite de nota deixa margem (90) e nada compara com
  números anteriores.

## Abordagens consideradas

1. Só telas públicas com stub mínimo: barato, mas deixa de fora quase todo o app (atrás de login).
2. Backend real no CI: mais fiel, porém depende de outro repo, de Postgres e de segredos, e é lenta e frágil.
3. **Escolhida (pela autora): Playwright com a API simulada.** O `vite preview` serve o build; o Playwright usa Chromium real e
   responde `/api/v1/...` com dados fictícios. Cobre as telas autenticadas e é o teste de celular e desktop.

## Desenho

**Pastas.** `e2e/` na raiz (fora de `src/` e `testes/`, então o Vitest não a executa): `playwright.config.ts`, `telas.ts` (lista
única de telas), `api.ts` (respostas simuladas), `axe.spec.ts`, `lighthouse.spec.ts`, `wcag22.spec.ts`. Script `npm run a11y`.

**Servidor.** `vite preview` do build de produção, na porta fixa, iniciado pelo `webServer` do Playwright. Contexto com
`serviceWorkers: 'block'`, porque o service worker do PWA (ativo só no build) passaria por cima da simulação de rede.

**API simulada.** `page.route('**/api/v1/**')` responde por chave `"GET /v1/conta"`, no mesmo formato do `servidorFalso` dos
testes de unidade, reaproveitando os fixtures de `src/testes/` que não dependem do Vitest (`perfil`, `plano`, `mercado`, `rede`,
`conversas`, `onboarding`, `curriculo`). Duas personas: sem sessão (`/v1/conta` → 401) para as telas públicas e com sessão para
as demais. Rota que o app pedir e a simulação não tiver vira falha do teste (como no `servidorFalso`), para o mock não ficar
para trás do app. Os corpos são tipados com `tipos.gen.ts`: se o contrato mudar, o TypeScript acusa.

**Lista de telas (`telas.ts`).** Pública: `/entrar`, `/criar-conta`, `/privacidade`. Com sessão: Início, Oráculo (com uma
conversa aberta), Minha conta, Salários & Mercado, Rede, Onboarding e uma aba "em breve". Um teste confere que toda rota de
`App.tsx` está na lista ou numa lista explícita de exceções, no estilo do teste do catálogo: tela nova sem axe e Lighthouse
falha. Os PRs #49 a #51 (Vagas e Academia) adicionam suas linhas ao rebasear.

**axe.** `@axe-core/playwright` com as tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. Falha em `critical` e
`serious`; `moderate` e `minor` saem no relatório, sem reprovar. Uma exceção só entra com regra, tela e motivo escritos no código.

**Lighthouse.** Pacote `lighthouse` programático, ligado ao Chromium do Playwright por `--remote-debugging-port`, categoria
`accessibility` apenas, emulação de celular e de desktop. Falha se a nota ficar abaixo de 90. HTML e JSON de cada medição vão
para `e2e/relatorios/` (ignorado pelo git) e viram artefato do job.

**WCAG 2.2.** Em cada tela e tamanho: o primeiro Tab foca o link "Pular para o conteúdo"; o elemento focado tem contorno
visível (estilo calculado, não só `:focus`); a 320 px não há rolagem horizontal. Alvo mínimo de 24 px (2.5.8) já vem da regra
`target-size` do axe.

**CI.** Job novo `acessibilidade` em `ci.yml`, em paralelo ao `build`: `npm ci`, `npx playwright install --with-deps chromium`,
`npm run build`, `npm run a11y`, `upload-artifact` dos relatórios (`if: always()`). Versões fixas, como no resto do repo.

**Docs.** Aqui: README e `AGENTS.md` (comando, o que reprova, como adicionar tela e como ler o relatório). No
`artemishub_docs`, em PR à parte citando este: matriz de compatibilidade (Chromium por CI em 390 e 1280 px; Safari, Firefox e
aparelho real como teste manual, a ser feito pelo grupo) e o ADR de Playwright e Lighthouse na CI, como rascunho para a
equipe aprovar. O site é atualizado pelo mesmo PR do docs.

## Decisões minhas, para conferir

- Falhar em `critical` e `serious` (a issue só diz "crítico"), por ser o limite usual e mais seguro.
- 390×844 e 1280×800 como os dois tamanhos; 320 px só para o reflow.
- Uma medição de Lighthouse por tela e tamanho, sem repetir; o limite de 90 é a margem contra variação.
- Lighthouse e axe no mesmo job, e não em dois, para buildar uma vez.

## Riscos

- Duração do job (Chromium + Lighthouse em cerca de 10 telas × 2 tamanhos): estimativa de poucos minutos; se passar de 8,
  separar em dois jobs em paralelo.
- Violações reais já existentes podem aparecer na primeira rodada. As pontuais eu corrijo no mesmo PR; as grandes viram issue,
  com exceção documentada e temporária.
- O mock pode divergir do backend real: mitigado pelos tipos do contrato e pela falha em rota não simulada; não substitui o
  teste de jornada com backend, que continua fora do escopo.
