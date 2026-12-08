# Acessibilidade na CI Implementation Plan

> **Atualização (frontend#54):** a CI também roda o axe e o reflow no WebKit (projetos `safari-celular` e `safari-desktop`). O teclado e o Lighthouse ficam só no Chromium. Safari real, Firefox e aparelho real seguem manuais. Este documento registra o que foi decidido em 08/12/2026.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** axe e Lighthouse de acessibilidade rodando na CI, em Chromium real, em todas as telas, em celular e desktop.

**Architecture:** Playwright serve o build com `vite preview` e responde `/api/v1/...` com dados fictícios (`page.route`). Specs rodam o axe, três checagens de WCAG 2.2 e o Lighthouse (acessibilidade) por tela e tamanho. Um teste do Vitest garante que toda rota do `App.tsx` está na lista de telas.

**Tech Stack:** `@playwright/test`, `@axe-core/playwright`, `lighthouse`, Vite preview, GitHub Actions. Versões fixas, como no resto do repo.

**Spec:** `docs/superpowers/specs/2026-12-08-acessibilidade-na-ci-design.md`. Issue: frontend#3.

## Global Constraints

- axe com as tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`; reprova `critical` e `serious`.
- Lighthouse, categoria `accessibility`, nota mínima 90.
- Tamanhos: celular 390×844 e desktop 1280×800; reflow a 320 px.
- `serviceWorkers: 'block'` no contexto do Playwright.
- Rota da API que o app pedir e a simulação não tiver faz o teste falhar.
- Sem segredo, sem backend, sem dado pessoal real; nomes e e-mails inventados (`example.com`).
- Cor literal só em `src/ui/estilo.css` (regra do repo): `e2e/` não define cor.
- Texto em português; commits em Conventional Commits, em português depois dos dois-pontos.
- Desvio da spec: os fixtures de `src/testes/` que importam o Vitest (`mercado`, `rede`, `conversas`, `servidorFalso`) não podem ser importados fora do Vitest; só `perfil.ts` e `plano.ts` são reaproveitados. O resto é redefinido em `e2e/api.ts`, tipado com `tipos.gen.ts`.

## Review Focus

- Rota nova no app sem linha na simulação: o teste falha dizendo qual rota (task 2).
- Tela nova no `App.tsx` sem entrada em `e2e/telas.ts`: o teste do Vitest falha (task 2).
- Service worker do build interceptando a rede: bloqueado no contexto (task 1).
- Violação `moderate`/`minor`: não reprova, mas aparece no relatório (task 3).
- Lighthouse sem Chromium do Playwright acessível: erro claro, sem nota fingida (task 5).

---

## Estrutura de arquivos

- `e2e/playwright.config.ts`: projetos `celular` e `desktop`, `webServer`, `serviceWorkers: 'block'`.
- `e2e/telas.ts`: lista única de telas e exceções.
- `e2e/api.ts`: respostas simuladas e `instalarApi(page, persona)`.
- `e2e/fixture.ts`: `test` estendido com `abrir(tela)`.
- `e2e/axe.spec.ts`, `e2e/wcag22.spec.ts`, `e2e/lighthouse.spec.ts`.
- `testes/telas-e2e.test.ts`: guarda de cobertura das rotas.
- `tsconfig.e2e.json` (referenciado em `tsconfig.json`), `.gitignore`, `package.json`, `.github/workflows/ci.yml`, `README.md`, `AGENTS.md`.

### Task 1: Dependências, configuração e esqueleto

**Files:** Modify `package.json`, `package-lock.json`, `tsconfig.json`, `.gitignore`; Create `e2e/playwright.config.ts`, `tsconfig.e2e.json`.

**Interfaces:** Produces: script `npm run a11y` (`playwright test -c e2e/playwright.config.ts`); projetos Playwright `celular` (390×844, mobile) e `desktop` (1280×800); `baseURL` `http://127.0.0.1:4173`.

- [ ] **Step 1:** Instalar `@playwright/test`, `lighthouse` e `@axe-core/playwright` com versão exata (`npm i -D --save-exact`); o `@axe-core/playwright` precisa de `axe-core` compatível com o 4.14.0 já fixado (escolher a versão dele que o aceite, sem duplicar o axe-core).
- [ ] **Step 2:** `e2e/playwright.config.ts`: `testDir: '.'`, `webServer` rodando `npm run build && npx vite preview --host 127.0.0.1 --port 4173` com `reuseExistingServer: !process.env.CI`, `use.serviceWorkers: 'block'`, `reporter: [['list'], ['html', { outputFolder: 'relatorios/html', open: 'never' }]]`, `outputDir: 'relatorios/resultados'`.
- [ ] **Step 3:** `tsconfig.e2e.json` (copiar as opções do `tsconfig.node.json`, `include: ["e2e"]`, sem `tsBuildInfo` repetido), referência em `tsconfig.json`; `.gitignore` ganha `e2e/relatorios/`, `playwright-report/`, `test-results/`.
- [ ] **Step 4:** Spec temporária `e2e/fumaca.spec.ts` que abre `/entrar` e espera o `<title>`; rodar `npx playwright install chromium` e `npm run a11y`. Esperado: 2 testes passam (celular, desktop). Apagar a spec depois da task 3.
- [ ] **Step 5:** `npm run lint && npm run build` (o `tsc -b` precisa enxergar o `e2e/`). Commit: `ci: configura o Playwright para a acessibilidade (#3)`.

### Task 2: API simulada, lista de telas e guarda de cobertura

**Files:** Create `e2e/api.ts`, `e2e/telas.ts`, `e2e/fixture.ts`, `testes/telas-e2e.test.ts`.

**Interfaces:**
- Produces `type Tela = { nome: string; caminho: string; persona: 'visitante' | 'usuaria'; pronta: string }` (`pronta` é o nome acessível do `heading` de nível 1 que indica a tela carregada).
- Produces `TELAS: Tela[]` e `EXCECOES: { caminho: string; motivo: string }[]`.
- Produces `instalarApi(page: Page, persona: Tela['persona']): Promise<{ naoSimuladas: string[] }>`.
- Produces `test` com a fixture `abrir(tela: Tela): Promise<void>` (instala a API, vai ao caminho, espera `pronta`, e falha se `naoSimuladas` não estiver vazio).

- [ ] **Step 1 (teste primeiro):** `testes/telas-e2e.test.ts` (projeto `projeto` do Vitest, ambiente node): lê `src/ui/App.tsx`, extrai os `path={...}` e resolve as constantes `CAMINHO_*` de `src/ui/navegacao/caminhos.ts`, `src/ui/navegacao/abas.ts` e `src/dominio/rede.ts`; `ABAS` marcadas `emBreve` entram pelo `caminho`; remove `:id?`. Asserts: `toda rota do App está em TELAS ou em EXCECOES` e `EXCECOES só tem motivo preenchido` e `TELAS não repete caminho`. Rodar: falha por `e2e/telas.ts` inexistente.
- [ ] **Step 2:** `e2e/telas.ts` com: visitante `/entrar` ("Entrar"), `/criar-conta`, `/privacidade`; usuária `/alvos` (Início), `/oraculo` e `/oraculo/aaaaaaaa-0000-4000-8000-000000000001`, `/conta`, `/mercado`, `/rede`, `/boas-vindas` e uma aba em breve de `ABAS`. `EXCECOES` começa com `/catalogo` (só em desenvolvimento, motivo escrito). Os `pronta` saem do `<h1>` de cada tela; conferir no navegador na task 3.
- [ ] **Step 3:** `e2e/api.ts`: mapa `"MÉTODO /v1/caminho?query"` → `{ status, corpo }`; persona `visitante`: `GET /v1/conta` 401 e `GET /v1/consentimento` 200 (tipado com `Esquemas['ConsentimentoSaida']`); persona `usuaria`: conta (inventada, `example.com`), perfil e impacto (de `src/testes/perfil.ts`), plano vazio (`src/testes/plano.ts`), curriculo 404, lista de conversas com uma conversa e a conversa aberta com duas mensagens, mercado (`ocupacoes` e `faixa` do perfil CHEIO), feed da Rede com três publicações, comentários. Imagem da Rede (`/api/v1/rede/imagens/p1`) responde um PNG de 1×1. `instalarApi` registra `page.route('**/api/v1/**')`, tira o prefixo, e rota fora do mapa responde 599 e entra em `naoSimuladas`.
- [ ] **Step 4:** `e2e/fixture.ts` com `abrir`. Rodar `npx vitest run testes/telas-e2e.test.ts`: passa. Rodar uma spec descartável que abre cada tela e confere `pronta` nos dois projetos; ajustar `pronta` e a simulação até todas passarem sem `naoSimuladas`.
- [ ] **Step 5:** `npm run lint`. Commit: `ci: simula a API e lista as telas auditadas (#3)`.

### Task 3: axe em navegador real

**Files:** Create `e2e/axe.spec.ts`; Delete `e2e/fumaca.spec.ts`.

**Interfaces:** Consumes `TELAS`, `test`/`abrir` (task 2). Produces `const TAGS_DO_AXE: string[]` em `e2e/axe.ts` e `async function auditar(page: Page): Promise<{ graves: string[]; leves: string[] }>`.

- [ ] **Step 1 (teste primeiro):** `axe.spec.ts` gera um teste por tela (`test(\`${tela.nome}: sem violação grave\`)`) que abre a tela, chama `auditar` e espera `graves` igual a `[]`; `leves` vai para `testInfo.annotations`. Rodar: falha (sem `auditar`).
- [ ] **Step 2:** `e2e/axe.ts`: `new AxeBuilder({ page }).withTags(TAGS_DO_AXE).analyze()`, separando por `impact` (`critical`/`serious` → `graves`, formato `regra: ajuda (n nós) alvo`). Sem `color-contrast` desligado.
- [ ] **Step 3:** Rodar `npm run a11y`. Violação real: corrigir o código da tela se for pontual (um teste de unidade mantém o ajuste); se grande, registrar a exceção em `e2e/axe.ts` como `{ regra, tela, motivo }` com issue citada, e a spec confere que toda exceção tem `motivo`.
- [ ] **Step 4:** Commit: `ci: axe em navegador real nas telas, em celular e desktop (#3)`.

### Task 4: WCAG 2.2 que o axe não cobre

**Files:** Create `e2e/wcag22.spec.ts`.

**Interfaces:** Consumes `TELAS`, `abrir`.

- [ ] **Step 1 (testes):** por tela: `primeiro Tab foca "Pular para o conteúdo"` (`page.keyboard.press('Tab')`, o elemento ativo tem esse nome acessível e fica visível); `foco visível` (depois de Tab, o elemento ativo tem `outline-style` diferente de `none` e `outline-width` > 0, ou `box-shadow` diferente de `none`); `sem rolagem lateral a 320 px` (`setViewportSize({ width: 320, height: 640 })`, `scrollWidth <= clientWidth` no `documentElement`). Exceção de `/boas-vindas`: o skip link não existe (a tela não usa `Estrutura`); registrar em `EXCECOES_DE_PULAR` com motivo, depois de conferir na tela.
- [ ] **Step 2:** Rodar; falha real vira correção pontual (ex.: estilo de foco) ou issue.
- [ ] **Step 3:** Commit: `ci: checagens de WCAG 2.2 (foco, pular conteúdo e reflow) (#3)`.

### Task 5: Lighthouse de acessibilidade

**Files:** Create `e2e/lighthouse.spec.ts`, `e2e/lighthouse.ts`.

**Interfaces:** Produces `async function notaDeAcessibilidade(url: string, porta: number, tamanho: 'celular' | 'desktop'): Promise<{ nota: number; html: string }>`; constante `NOTA_MINIMA = 90`.

- [ ] **Step 1 (teste primeiro):** `lighthouse.spec.ts`: um teste por tela e projeto; lança o Chromium com `--remote-debugging-port` (contexto persistente do Playwright), instala a API na página, navega até a tela, chama `notaDeAcessibilidade` (a nota é da página já carregada, com `disableStorageReset` e sem recarregar a rede: usar o modo `snapshot` do Lighthouse, que audita o estado atual da página) e espera `nota >= NOTA_MINIMA`; grava o HTML em `e2e/relatorios/lighthouse/<tela>-<tamanho>.html`.
- [ ] **Step 2:** `e2e/lighthouse.ts` com `lighthouse(url, { port, onlyCategories: ['accessibility'], output: 'html' }, config)` em modo snapshot, `formFactor` e `screenEmulation` por tamanho. Se a conexão com a porta falhar, o erro diz que o Chromium do Playwright não ficou acessível.
- [ ] **Step 3:** Rodar `npm run a11y`. Nota abaixo de 90: ver o relatório, corrigir se pontual.
- [ ] **Step 4:** Commit: `ci: Lighthouse de acessibilidade com nota mínima 90 (#3)`.

### Task 6: Job na CI e documentação

**Files:** Modify `.github/workflows/ci.yml`, `README.md`, `AGENTS.md`.

- [ ] **Step 1:** Job `acessibilidade` (paralelo ao `build`): checkout, `setup-node` com `.nvmrc` e cache npm, `npm ci`, `npx playwright install --with-deps chromium`, `npm run a11y`, e `actions/upload-artifact@v4` de `e2e/relatorios` com `if: always()`. O build roda pelo `webServer` do Playwright.
- [ ] **Step 2:** README: seção "Acessibilidade na CI" (o que reprova, `npm run a11y`, onde ficam os relatórios, como adicionar tela em `e2e/telas.ts`). `AGENTS.md`: `npm run a11y` na lista de comandos, a frase "tela nova entra em `e2e/telas.ts`" em Cuidados, e a nota de que `e2e/` não importa de `src/testes` os arquivos que usam Vitest.
- [ ] **Step 3:** `npm run lint && npm run tipos:conferir && npm test -- --run && npm run build && npm run a11y`; tudo verde. Commit: `ci: job de acessibilidade e documentação (#3)`.
- [ ] **Step 4:** Abrir o PR (draft) com `Closes #3`, citando o PR do docs; abrir o PR do `artemishub_docs` com a matriz de compatibilidade e o rascunho do ADR (próximo número livre), citando este.
