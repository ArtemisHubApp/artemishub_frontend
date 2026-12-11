# Modo noturno: plano de implementação

> **Para agentes:** SUB-SKILL OBRIGATÓRIA: `superpowers:executing-plans` (escolha da Amanda), tarefa por tarefa.
> Os passos usam caixas (`- [ ]`) para acompanhar.

**Objetivo:** tema escuro em todas as telas e componentes, escolhido em Minha conta › Aparência ou no atalho do topo,
guardado no aparelho e aplicado antes da primeira pintura.

**Arquitetura:** `dominio/tema.ts` resolve a preferência; `aplicacao/tema` guarda o estado e fala com uma porta;
`adaptadores/temaNoNavegador.ts` usa `localStorage`, `matchMedia` e o `<html>`. Um `public/tema.js` bloqueante aplica o
tema antes do CSS. As cores trocam só pelos valores dos tokens num bloco `[data-tema='escuro']` de `estilo.css`.

**Stack:** React 19, Vite, TypeScript, Tailwind 4, Vitest + Testing Library, Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-10-modo-noturno-design.md` (ler antes de cada tarefa).

## Restrições globais

- **O tema claro não muda.** Todo valor claro fica igual ao de hoje, exceto `marca-escura` (`#25031a` → `#53063a`, aprovado).
- Nenhum componente escolhe cor por tema: nada de `dark:` do Tailwind, nada de cor literal em `src/ui` fora de `estilo.css`.
- No escuro nenhum texto é vermelho; erro nunca só por cor (ícone e mensagem escrita).
- Chave do `localStorage`: `artemis:tema`; valores `automatico`, `claro`, `escuro`. Padrão: `automatico`.
- Atributo: `data-tema="claro" | "escuro"` no `<html>`, sempre o tema **resolvido**.
- `theme-color`: `#f5f2e9` no claro e `#121214` no escuro. Favicon escuro: `marca/favicon-escuro.png`.
- Rótulos exatos: "Ativar modo escuro" (lua, no claro), "Ativar modo claro" (sol, no escuro), legenda "Aparência",
  opções "Automático", "Claro", "Escuro", dica "Automático segue o tema do seu celular ou computador."
- Antes de cada commit: `npm run lint`, `npm run tipos:conferir`, `npm test -- --run`, `npm run build`, todos verdes.
- Commits em Conventional Commits, em português, terminando com `Refs #80`.
- Camadas: `ui` → `aplicacao` → `dominio`; `adaptadores` implementa as portas; só o `main.tsx` liga tudo.

## Foco da revisão

1. **Storage indisponível** (Safari privado, cota cheia, `localStorage` que lança): o app abre e o atalho funciona na aba;
   vale Automático. Teste na Tarefa 4 e na Tarefa 3 (`tema.js` não lança).
2. **Valor guardado estranho** (`"dark"`, `""`, JSON velho): vira Automático. Teste na Tarefa 2 e na Tarefa 3.
3. **Sistema troca de tema com o app aberto:** em Automático a tela acompanha; em Claro ou Escuro, não. Teste na Tarefa 4.
4. **Outra aba muda a preferência:** esta aba acompanha (evento `storage`). Teste na Tarefa 4.
5. **Sair e entrar de novo, ou trocar de conta:** a preferência continua. Teste na Tarefa 8 (sair não apaga a chave).

---

### Task 1: tokens dos dois temas e contraste

**Arquivos:**
- Modificar: `src/ui/estilo.css`, `src/ui/catalogo/Tokens.tsx`, `docs/design-system.md` (só a seção Tokens)
- Teste: `src/ui/contraste.test.ts`, `src/ui/estilo.test.ts`

**Interfaces:**
- Produz: tokens `acao-texto`, `titulo`, `erro`, `item-ativo`, `borda-peca` e os nove `grafico-*` da spec (classes `text-acao-texto`, `text-titulo`,
  `text-erro`, `bg-item-ativo`, `border-borda-peca`, `ring-borda-peca`); bloco `[data-tema='escuro']`; bloco
  `[data-tema='claro']` que repete o `@theme` (para o catálogo mostrar o claro dentro de uma página escura);
  variável `--imagem-do-fundo` usada no `body`.

- [ ] **Passo 1: testes que falham.** Em `contraste.test.ts`, troque `corDoToken(nome)` por
  `corDoToken(nome, tema: 'claro' | 'escuro')`, que lê o `@theme` no claro e o bloco `[data-tema='escuro']` no escuro
  (cai no `@theme` se o token não estiver no bloco escuro), aceitando `#rrggbb`, `#rrggbbaa` e `transparent`.
  Rode cada `it.each` nos dois temas. Pares de 4,5:1 a acrescentar: `acao-texto`, `titulo` e `erro` sobre `fundo`,
  `superficie` e `superficie-suave`; `texto-sobre-acao` sobre `marca-escura` e `item-ativo`; `fundo` sobre `marca`.
  Retire do escuro os pares `acao` sobre fundos (vermelho como texto não existe mais) e passe a exigir `acao-texto`.
  3:1 só no escuro: `borda-peca` sobre `fundo`, `superficie`, `superficie-suave`; `grafico-forte`, `grafico-suave`,
  `grafico-trilho`, `grafico-faixa-inicio`, `faixa-meio`, `faixa-fim` e `grafico-ponto` sobre `superficie`;
  `grafico-traco` e `grafico-traco-mediana` sobre `grafico-forte` e `grafico-suave`; `grafico-contorno` e
  `grafico-contorno-mediana` sobre `superficie`. Nos dois temas: o claro de cada `grafico-*` igual ao valor de hoje
  (tabela da spec). Novo teste
  `'todo token de cor do claro tem valor no escuro ou está em IGUAIS_NOS_DOIS'`, com
  `IGUAIS_NOS_DOIS = ['acao', 'texto-sobre-acao', 'marca-escura', 'borda-acao', 'faixa-meio', 'detalhe']`.
  Em `estilo.test.ts`: `'o bloco claro repete o @theme, cor por cor'` e
  `'no escuro o body usa o brilho roxo e color-scheme dark'`.
- [ ] **Passo 2:** `npm test -- --run src/ui/contraste.test.ts src/ui/estilo.test.ts`. Esperado: FALHA (tokens e blocos não existem).
- [ ] **Passo 3: implementar em `estilo.css`.** Valores da tabela "Tokens" da spec (inclusive `fundo #121214`,
  `borda rgba(255,255,255,0.12)` escrito como `#ffffff1f`, `foco #f2c2d2`, `faixa-fim #d6302e` no escuro). No escuro,
  `color-scheme: dark` e `--imagem-do-fundo: radial-gradient(1200px 700px at 85% -10%, #3a0a2c 0%, #121214 60%)`;
  no `body`, `background-image: var(--imagem-do-fundo)` com `background-attachment: fixed`. Seletor por atributo, não só
  `:root`. Nenhuma classe muda nesta tarefa.
- [ ] **Passo 4:** os mesmos testes passam; `Catalogo.test.tsx` passa (todo token aparece no catálogo).
- [ ] **Passo 5: catálogo e doc.** `Tokens.tsx` mostra duas amostras por token (claro e escuro, cada uma num
  `div data-tema`). Em `docs/design-system.md`, a tabela de tokens ganha a coluna Escuro e as linhas `acao-texto`,
  `titulo`, `erro`, `item-ativo` e `borda-peca`.
- [ ] **Passo 6: commit** `feat: tokens do tema escuro e contraste nos dois temas`.

### Task 2: domínio do tema

**Arquivos:** Criar `src/dominio/tema.ts`; Teste `src/dominio/tema.test.ts`

**Interfaces (produz):**
```ts
export type Preferencia = 'automatico' | 'claro' | 'escuro';
export type Tema = 'claro' | 'escuro';
export const PREFERENCIAS: readonly Preferencia[];        // na ordem: automatico, claro, escuro
export const CHAVE_DO_TEMA = 'artemis:tema';
export const COR_DA_BARRA: Record<Tema, string>;          // { claro: '#f5f2e9', escuro: '#121214' }
export function lerPreferencia(guardado: string | null): Preferencia;
export function resolverTema(preferencia: Preferencia, sistemaEscuro: boolean): Tema;
export function alternar(tema: Tema): Preferencia;        // claro → 'escuro', escuro → 'claro'
```
`COR_DA_BARRA` mora no domínio porque o `tema.js` e o build a conferem; não é cor de interface (o lint só olha `src/ui`).

- [ ] **Passo 1: testes.** `resolverTema` nas 6 combinações; `alternar` nos 2 temas; `lerPreferencia` devolve o valor
  para os três válidos e `'automatico'` para `null`, `''`, `'dark'`, `'"escuro"'`, `'ESCURO'`.
- [ ] **Passo 2:** `npm test -- --run src/dominio/tema.test.ts` falha (módulo não existe).
- [ ] **Passo 3:** implementar.
- [ ] **Passo 4:** passa.
- [ ] **Passo 5: commit** `feat: regra do tema no domínio`.

### Task 3: `tema.js` antes da primeira pintura, `theme-color` e favicon

**Arquivos:**
- Criar: `public/tema.js`, `public/marca/favicon-escuro.png`, `src/dominio/temaJs.test.ts`
- Modificar: `index.html`, `testes/build.test.ts`, `pwa.ts` (só o comentário do `FUNDO`)

**Interfaces:** consome `CHAVE_DO_TEMA`, `lerPreferencia`, `resolverTema`, `COR_DA_BARRA` (Tarefa 2), só nos testes.

- [ ] **Passo 1: testes.** `temaJs.test.ts` (jsdom): para cada guardado em `[null, 'claro', 'escuro', 'automatico', 'lixo']`
  × `sistemaEscuro` em `[false, true]`, roda o texto de `public/tema.js` (via `new Function`) com `localStorage` e
  `matchMedia` falsos e espera `document.documentElement.dataset.tema === resolverTema(lerPreferencia(guardado), sistemaEscuro)`,
  o `content` do `meta[name=theme-color]` igual a `COR_DA_BARRA[tema]` e o `href` do `link[rel=icon]` terminando em
  `favicon-escuro.png` só no escuro. Mais um caso: `localStorage.getItem` que lança → `data-tema` do sistema, sem exceção.
  Em `build.test.ts`: `'o dist/index.html carrega /tema.js, sem async nem defer, antes de toda folha de estilo'`;
  `'o tema.js entra no precache'`; e a constante `#121214` de `COR_DA_BARRA.escuro` igual ao token `fundo` do bloco escuro.
- [ ] **Passo 2:** os testes falham.
- [ ] **Passo 3: implementar.** `public/tema.js`: script clássico, num `try/catch`, sem dependências, que repete a regra de
  `resolverTema` e `lerPreferencia` (comentário apontando para `src/dominio/tema.ts` e para o teste que confere as duas
  cópias). `index.html`: `<script src="/tema.js"></script>` logo depois do `theme-color`, antes de tudo que carrega CSS.
  `favicon-escuro.png`: o emblema (`public/marca/emblema.png`) num círculo `#f5f2e9` sobre `#121214`, no tamanho do
  `favicon.png` atual (o teste "o ícone da aba é o do site, pequeno" vale para os dois). O manifesto não muda.
- [ ] **Passo 4:** os testes passam; `npm run build` e `build.test.ts` verdes.
- [ ] **Passo 5: commit** `feat: tema aplicado antes da primeira pintura, com theme-color e favicon`.

### Ajustes feitos entre a Task 3 e a Task 4 (10/12/2026)

Fora da numeração, já commitados: fundo neutro e sólido no escuro (frontend#80) e cor por tipo na Academia
(frontend#81). Valores e testes na seção "Ajustes de 10/12/2026" da spec. Nas tarefas seguintes, use os valores novos
(a Task 11 já está com `#121214`, `#f4f2f3` e `#1e1e22`); o `--imagem-do-fundo` da Task 1 saiu.

### Task 4: aplicação e adaptador do tema

**Arquivos:**
- Criar: `src/aplicacao/tema/PortaDoTema.ts`, `src/aplicacao/tema/TemaProvider.tsx`, `src/adaptadores/temaNoNavegador.ts`
- Modificar: `src/main.tsx`
- Teste: `src/aplicacao/tema/TemaProvider.test.tsx`, `src/adaptadores/temaNoNavegador.test.ts`

**Interfaces (produz):**
```ts
// PortaDoTema.ts
export interface PortaDoTema {
  ler(): Preferencia;
  gravar(preferencia: Preferencia): void;              // nunca lança
  sistemaEscuro(): boolean;
  observarSistema(aoMudar: (escuro: boolean) => void): () => void;
  observarOutraAba(aoMudar: (preferencia: Preferencia) => void): () => void;
  aplicar(tema: Tema): void;                           // data-tema, theme-color e favicon
}
// TemaProvider.tsx
export function TemaProvider(props: { porta: PortaDoTema; children: ReactNode }): JSX.Element;
export function useTema(): { preferencia: Preferencia; tema: Tema; escolher(p: Preferencia): void };
// temaNoNavegador.ts
export function criarTemaNoNavegador(janela?: Window): PortaDoTema;
```

- [ ] **Passo 1: testes do provider** (com uma porta falsa em memória): começa com `porta.ler()`; `escolher('escuro')`
  grava, aplica `'escuro'` e muda `tema`; em `automatico`, `observarSistema(true)` muda `tema` para `'escuro'` e aplica;
  em `claro`, a mesma notificação não muda nada; `observarOutraAba('escuro')` muda a preferência sem gravar de novo;
  desmontar cancela as duas observações; `useTema` fora do provider lança `Error('useTema fora do TemaProvider')`.
- [ ] **Passo 2: testes do adaptador** (jsdom): `gravar` com `setItem` que lança não lança; `ler` com `getItem` que lança
  devolve `'automatico'`; `aplicar('escuro')` põe `data-tema="escuro"`, `theme-color` `#121214` e o favicon escuro;
  o evento `storage` com `key === CHAVE_DO_TEMA` chama `observarOutraAba` com o valor lido por `lerPreferencia`.
- [ ] **Passo 3:** os dois falham.
- [ ] **Passo 4: implementar.** O provider calcula `tema` com `resolverTema` e chama `porta.aplicar` num `useLayoutEffect`.
  No `main.tsx`, `<TemaProvider porta={criarTemaNoNavegador()}>` por fora de `<NovaVersao>` e do `BrowserRouter`.
- [ ] **Passo 5:** passam; suíte inteira verde.
- [ ] **Passo 6: commit** `feat: preferência de tema no aparelho, com Automático seguindo o sistema`.

### Task 5: vermelho como texto, títulos, erro e item ativo

**Arquivos:** os 45 arquivos de `src/ui` com `text-acao` (lista: `grep -rl 'text-acao' src/ui --include=*.tsx`),
`src/ui/navegacao/classesDoItem.ts`; Teste: `src/ui/estilo.test.ts`, `src/ui/navegacao/classesDoItem.test.ts` (se existir; senão crie).

**Interfaces:** consome os tokens da Tarefa 1.

- [ ] **Passo 1: testes.** Em `estilo.test.ts`, `'nenhum componente usa o vermelho de ação como texto'`: varre os `.tsx`
  e `.ts` de `src/ui` (fora `catalogo` e testes) e falha em qualquer `text-acao` que não seja `text-acao-texto`. `classesDoItem`: o item ativo tem `bg-item-ativo text-texto-sobre-acao`.
  Os testes de componentes que hoje conferem `text-acao` (ex.: `Aviso`, `TituloDeSecao`) passam a esperar o token novo.
- [ ] **Passo 2:** falham.
- [ ] **Passo 3: migrar,** por papel: título em serifa (`font-titulo`) → `text-titulo`; `Aviso` `erro`, erros de `Campo`,
  `AreaDeTexto`, `Seletor`, `CaixaDeAceite`, `CampoDePergunta` → `text-erro`; o resto (links, sobretítulos, aba ativa,
  ícones, flecha) → `text-acao-texto`. `border-acao` de campo com erro → `border-erro`. Conferir que todo erro tem ícone ou
  texto além da cor; onde só houver cor, acrescentar o ícone `fechar` decorativo antes da mensagem.
- [ ] **Passo 4:** passam; suíte verde; o claro idêntico (os valores claros são os mesmos).
- [ ] **Passo 5: commit** `feat: títulos, erros, links e item ativo com tokens próprios para o escuro`.

### Task 6: painéis da marca e estado ligado

**Arquivos:** `EstruturaComPainel`, `entrada/PainelDeDestaques`, `Toast`, `rede/LateralDaRede`, `Botao`, `BotaoDeIcone`,
`BotaoDoSite`, `telas/Rede.tsx` (botão de publicar), `Pilula`, `FiltroSuspenso`, `onboarding/CartaoDeAlvo`,
`entrada/MiniTelas`; Teste: `src/ui/estilo.test.ts`.

- [ ] **Passo 1: teste** `'texto creme só sobre fundo que fica escuro nos dois temas'`: em `src/ui`, nenhum `className`
  com `text-texto-sobre-acao` pode ter também `bg-marca` (sem `-escura`) nem `hover:bg-marca`/`enabled:hover:bg-marca`.
- [ ] **Passo 2:** falha.
- [ ] **Passo 3:** painéis e hovers → `bg-marca-escura`; estado ligado (`Pilula` ligada, `CartaoDeAlvo` marcado) →
  `bg-marca text-fundo`. `FiltroSuspenso` com escolha mantém `bg-superficie-suave` com `border-marca` (no escuro, rosa claro).
  `MiniTelas`: conferir cada par contra o quadro 21 noturno.
- [ ] **Passo 4:** passa; suíte verde.
- [ ] **Passo 5: commit** `feat: painéis da marca e estado ligado nos dois temas`.

### Task 7: borda das peças

**Arquivos:** `EtiquetaDoPrazo`, `Mensagem`, `Cartao`, `academia/CartaoDaOportunidade`, `academia/InscricoesFechando`,
`vagas/CartaoDaVaga`, `rede/Publicacao`, `rede/NovaPublicacao`, `mercado/*` (cartões), `inicio/*` (cartões e blocos),
`telas/oraculo/CartaoDaConversa`, `curriculo/IndicadorDoCurriculo`; Teste: os `.test.tsx` desses componentes que já existem.

- [ ] **Passo 1: teste** por componente-base: `Cartao`, `Mensagem` e `EtiquetaDoPrazo` têm `ring-1 ring-inset ring-borda-peca`.
- [ ] **Passo 2:** falha.
- [ ] **Passo 3:** aplicar `ring-1 ring-inset ring-borda-peca` (sem tocar na borda própria, regra da spec "Bordas das
  peças"); `Pilula` desligada não recebe.
- [ ] **Passo 4:** passa.
- [ ] **Passo 5: commit** `feat: borda das peças sobre fundo parecido no escuro`.

### Task 8: logo no escuro e atalho do tema

**Arquivos:**
- Criar: `src/ui/componentes/BotaoDoTema.tsx`, `BotaoDoTema.test.tsx`
- Modificar: `Icone.tsx` (ícones `lua` e `sol`, traço 24×24), `Marca.tsx`, `Marca.test.tsx` (criar se não existir),
  `Estrutura.tsx`, `EstruturaComPainel.tsx`, `EstruturaComBarra.tsx`, `entrada/BoasVindas.tsx`,
  `catalogo/exemplosBasicos.tsx` (exemplo do `BotaoDoTema`)

**Interfaces:** consome `useTema` e `alternar`. Produz `BotaoDoTema(): JSX.Element` (sem props) e a prop opcional
`direita?: ReactNode` em `EstruturaComBarra` (a `EstruturaComPainel` põe o `BotaoDoTema` sozinha na linha da marca).

- [ ] **Passo 1: testes.** `BotaoDoTema` com tema claro: `getByRole('button', { name: 'Ativar modo escuro' })`; clicar
  chama `escolher('escuro')`; com tema escuro, nome "Ativar modo claro" e `escolher('claro')`; o botão tem `size-11` e
  `border`. `Marca` no escuro: `getByText('Artemis Hub')` visível, um só nome acessível "Artemis Hub", o emblema num
  `span` com `bg-texto-sobre-acao rounded-full`; no claro, igual a hoje. Presença: `Estrutura` (largo e estreito),
  Entrar no computador, no formulário do celular e nas boas-vindas, Criar conta nos dois — cada um com um botão "Ativar
  modo escuro". Foco da revisão 5: depois de "Sair", `localStorage.getItem('artemis:tema')` continua `'escuro'`.
- [ ] **Passo 2:** falham.
- [ ] **Passo 3: implementar.** Botão com `BotaoDeIcone`-like de 44 px, `border border-borda-campo rounded-pilula`.
  Lugares: no cabeçalho largo da `Estrutura`, à direita (`justify-between`); no estreito, entre a `Marca` e o
  `AtalhoDaConta`; `EstruturaComPainel` na linha da marca, à direita; `EstruturaComBarra` no slot `direita` (Entrar e
  Criar conta passam `<BotaoDoTema />`); boas-vindas de Entrar, à direita da `Marca`.
- [ ] **Passo 4:** passam; `testes/telas-e2e.test.ts` e `Catalogo.test.tsx` verdes.
- [ ] **Passo 5: commit** `feat: atalho do tema no topo e logo provisório no escuro`.

### Task 9: Aparência em Minha conta

**Arquivos:** Criar `src/ui/conta/Aparencia.tsx`, `src/ui/conta/Aparencia.test.tsx`; Modificar `src/ui/telas/Conta.tsx`.

**Interfaces:** consome `useTema`, `PREFERENCIAS`. Produz `Aparencia(): JSX.Element`.

- [ ] **Passo 1: testes.** Um `group` "Aparência" com três rádios na ordem "Automático", "Claro", "Escuro"; "Automático"
  marcado sem nada guardado; a dica "Automático segue o tema do seu celular ou computador." ligada por
  `aria-describedby`; marcar "Escuro" chama `escolher('escuro')` e não envia pedido à API (`servidorFalso` sem pedidos);
  em `Conta.test.tsx`, o bloco vem depois de "Sessão".
- [ ] **Passo 2:** falham.
- [ ] **Passo 3:** `Opcoes` com `multipla={false}`, `formato="pilulas"`, `nome="tema"`, dentro de uma `section` com o
  `h2` "Aparência" no mesmo estilo de "Sessão" (`legendaEscondida`, para não repetir o nome).
- [ ] **Passo 4:** passam.
- [ ] **Passo 5: commit** `feat: Aparência em Minha conta`.

### Task 10: catálogo nos dois temas

**Arquivos:** `src/ui/catalogo/Catalogo.tsx`, `RotasDoCatalogo.tsx`, `ExemploDePainel.tsx`, `Catalogo.test.tsx`.

- [ ] **Passo 1: teste** `'cada componente aparece nos dois temas'`: para cada exemplo, existe um `[data-tema="claro"]`
  e um `[data-tema="escuro"]` dentro da `section` dele; e as rotas `/catalogo/estrutura?tema=escuro` e
  `/catalogo/estrutura-publica?tema=escuro` põem `data-tema="escuro"` na moldura.
- [ ] **Passo 2:** falha.
- [ ] **Passo 3:** cada exemplo em dois `div data-tema` com `bg-fundo text-texto` (grade de duas colunas a partir de
  `lg`); os iframes aparecem duas vezes, com e sem `?tema=escuro`.
- [ ] **Passo 4:** passa.
- [ ] **Passo 5: commit** `feat: catálogo mostra cada componente nos dois temas`.

### Task 11: gráficos (classes)

**Arquivos:** `src/ui/estilo.test.ts`, `mercado/GraficoDaFaixa.tsx`, `mercado/MulheresEHomens.tsx`,
`vagas/FaixaDaVaga.tsx`, `inicio/CartaoDoAlvo.tsx`, `onboarding/CartaoDeRetomar.tsx`, `componentes/BarraDaFlecha.tsx`,
`inicio/Roadmap.tsx` (✓ da etapa), `entrada/MiniTelas.tsx` (mini gráfico), `telas/Academia.tsx` (`border-faixa-meio`).

Consome os nove `grafico-*` da Tarefa 1 (já com contraste testado).

- [ ] **Passo 1: teste** em `estilo.test.ts`, `'gráficos só usam tokens grafico- e faixa-'`: nos arquivos acima, as barras
  e traços (`aria-hidden`) não usam `bg-acao`, `bg-marca`, `bg-destaque`, `bg-superficie` nem `from-superficie-suave`.
- [ ] **Passo 2:** falha.
- [ ] **Passo 3:** troca das classes conforme a tabela "Gráficos" da spec (Mulheres `grafico-forte`, Homens `grafico-suave`).
- [ ] **Passo 4:** passam.
- [ ] **Passo 5: commit** `feat: gráficos com 3:1 no escuro`.

### Task 12: acessibilidade na CI nos dois temas

**Arquivos:** `e2e/fixture.ts`, `e2e/axe.spec.ts`, `e2e/wcag22.spec.ts`, `e2e/layout.spec.ts`, `e2e/axe.ts`.

**Interfaces:** `abrir(tela, tema: Tema)` na fixture; `ExcecaoDoAxe` ganha `tema?: 'claro' | 'escuro'`.

- [ ] **Passo 1:** cada spec (menos o Lighthouse) faz `for (const tema of ['claro', 'escuro'] as const)` e nomeia o teste
  `` `${tela.nome} · ${tema}: …` ``; a fixture chama `page.emulateMedia({ colorScheme: tema === 'escuro' ? 'dark' : 'light' })`
  antes do `goto` e confere `html[data-tema]` igual a `tema`. O teste "toda exceção do axe tem motivo" continua.
- [ ] **Passo 2:** `npm run a11y` (Chromium e WebKit). Esperado: verde nos dois temas; cada violação vira correção de
  token ou classe na tarefa dona, nunca exceção sem regra, tela, tema e motivo.
- [ ] **Passo 3: commit** `test: axe, WCAG 2.2 e layout nos dois temas`.

### Task 13: documentação, PRs e revisão final

**Arquivos:** `docs/design-system.md`, `AGENTS.md`, `README.md` (se citar cores).

- [ ] **Passo 1:** `design-system.md`: regras da spec (vermelho só como fundo, `titulo`, `erro`, `item-ativo`, painel da
  marca, estado ligado, `borda-peca`, gráficos, logo provisório), `BotaoDoTema`, `Aparencia`, `tema.js` e "como conferir
  nos dois temas". `AGENTS.md`: `text-acao` proibido (o teste o pega), `tema.js` repete `dominio/tema.ts` e a CI roda nos
  dois temas.
- [ ] **Passo 2:** commit `docs: design system e regras do modo noturno`; push de `feat/80-modo-noturno`; PR rascunho
  para `staging`, título `feat: modo noturno em todas as telas`, com `Closes #80`, o resultado do `npm run a11y`.
- [ ] **Passo 3:** issue no artemishub_docs (`docs: modo noturno em arquitetura/frontend.md`), worktree e PR para
  `staging` atualizando `arquitetura/frontend.md`; citar os dois PRs um no outro.
- [ ] **Passo 4:** revisão da branch inteira (`superpowers:requesting-code-review`) contra a spec e
  `codigo-limpo.md`; corrigir o que for confirmado.
