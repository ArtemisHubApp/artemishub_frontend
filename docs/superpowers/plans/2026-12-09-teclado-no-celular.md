# Teclado aberto no celular: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** com o teclado aberto no celular, esconder a navegação inferior e manter o campo de pergunta logo acima do teclado.

**Architecture:** função pura `medirTeclado` decide se o teclado está aberto a partir da `visualViewport`; o hook
`useTeclado` liga a função aos eventos; a `Estrutura` esconde a `NavegacaoInferior` e expõe `--fundo-do-chat`, que o
`rodape-do-chat` usa como `bottom`.

**Tech Stack:** React 19, TypeScript, Tailwind 4, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-09-teclado-no-celular-design.md`

## Global Constraints

- Limiar: altura visual 150 px abaixo da referência (maior altura vista na largura atual).
- Só conta com campo editável focado (`input` de texto, `textarea`, `[contenteditable]`) e zoom 1 (`|scale - 1| < 0.01`).
- Sem `visualViewport`: sempre fechado. Tela larga (menu lateral): nada muda.

## Review Focus

- Zoom de pinça sem campo focado: a navegação não some (teste em Task 1).
- Girar o celular (largura muda): a referência recomeça (teste em Task 1).
- Fechar o teclado sem tirar o foco (botão "baixar teclado" do iOS): a altura volta e a navegação volta (teste em Task 1).
- Checkbox ou botão focado não é campo editável (teste em Task 1).
- Desmontar a `Estrutura` remove os ouvintes (teste em Task 2).

---

### Task 1: `medirTeclado` (puro)

**Files:**
- Create: `src/ui/navegacao/teclado.ts`
- Test: `src/ui/navegacao/teclado.test.ts`

**Interfaces:**
- Produces:
  - `interface MedidaDaTela { largura: number; alturaDaJanela: number; alturaVisual: number; topoVisual: number; escala: number; editando: boolean }`
  - `interface Referencia { largura: number; altura: number }`
  - `interface Teclado { aberto: boolean; sobreposicao: number }`
  - `medirTeclado(medida: MedidaDaTela, referencia: Referencia | undefined): Teclado & { referencia: Referencia }`
  - `ehCampoEditavel(elemento: Element | null): boolean`
  - `const FECHADO: Teclado = { aberto: false, sobreposicao: 0 }`

- [ ] Testes: aberto com queda de 300 px e editando; fechado sem editar; fechado com escala 2; fechado com queda de 100 px;
  referência recomeça com outra largura; a referência sobe com altura maior; sobreposição `alturaDaJanela - (topo + altura)`,
  nunca negativa; em navegador que encolhe a janela (alturaDaJanela = alturaVisual) a sobreposição é 0 e conta como aberto;
  `ehCampoEditavel` aceita textarea, input text/email/search, contenteditable; recusa checkbox, botão, null.
- [ ] Rodar e ver falhar; implementar; rodar e ver passar; commit `fix: mede o teclado do celular pela janela visual`.

### Task 2: `useTeclado` e `Estrutura`

**Files:**
- Create: `src/ui/navegacao/useTeclado.ts`
- Modify: `src/ui/componentes/Estrutura.tsx`, `src/ui/estilo.css` (`rodape-do-chat`)
- Test: `src/ui/componentes/Estrutura.test.tsx`

**Interfaces:**
- Consumes: `medirTeclado`, `ehCampoEditavel`, `FECHADO` (Task 1).
- Produces: `useTeclado(): Teclado`.

- [ ] Testes na `Estrutura` com `visualViewport` falsa (EventTarget com `width`, `height`, `offsetTop`, `scale`):
  focar um textarea e encolher a altura visual 300 px → sem navegação inferior e `--fundo-do-chat` = sobreposição em px
  no contêiner; voltar a altura → navegação de volta e variável removida; sem `visualViewport` → navegação sempre;
  desmontar → `removeEventListener` chamado.
- [ ] `rodape-do-chat`: `bottom: var(--fundo-do-chat, calc(var(--spacing-navegacao) - 0.75rem + env(safe-area-inset-bottom)))`.
- [ ] Rodar, implementar, passar; lint, tipos, todos os testes; commit `fix: esconde a navegação e sobe o campo com o teclado aberto`.

### Task 3: verificação

- [ ] `npm run lint`, `npm run tipos:conferir`, `npm test -- --run`, `npm run build`.
- [ ] PR draft com o roteiro de teste no iPhone e no Android.
