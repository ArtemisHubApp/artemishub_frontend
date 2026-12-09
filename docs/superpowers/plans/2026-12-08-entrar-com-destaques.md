# Entrar com os destaques da Artemis: plano de implementação

> **Para quem executa:** use superpowers:executing-plans, tarefa por tarefa. Os passos usam caixas `- [ ]`.

**Objetivo:** a nova tela Entrar, com formulário e carrossel de quatro destaques, no computador e no celular (frontend#68).

**Arquitetura:** moldura nova `EstruturaComPainel` (a `EstruturaPublica` não muda); `Carrossel` (computador) e `CarrosselDeslizante` (celular) genéricos em `componentes/`; conteúdo e mini telas em `src/ui/entrada/`; `Entrar.tsx` fica com a lógica da sessão, a escolha da vista e `useTelaLarga()`. Só uma versão do carrossel entra no DOM.

**Stack:** React 19, TypeScript, Tailwind 4, Vitest + Testing Library, Playwright (axe, WCAG 2.2, Lighthouse).

**Spec:** `docs/superpowers/specs/2026-12-08-entrar-com-destaques-design.md`. Ler antes de começar.

## Restrições globais

- Antes de cada commit: `npm run lint`, `npm run tipos:conferir`, `npm test -- --run`, `npm run build`. No fim: `npm run a11y`.
- Prettier com aspas simples e largura 120. Commits em Conventional Commits, em português, na branch `feat/68-entrar-com-destaques`.
- Cores só por tokens de `src/ui/estilo.css` (nada de hexadecimal, `rgb()` etc. em `src/ui`). Par novo de texto e fundo entra em `src/ui/contraste.test.ts`. Sem token novo.
- Peça nova entra primeiro no `/catalogo` (`src/ui/catalogo/`); o teste do catálogo exige todo arquivo de `componentes/`.
- Movimento: `--duracao-elemento` e `@keyframes entrar`, sob `motion-safe:`. Nenhum `setInterval`, nenhum autoplay.
- Textos aprovados (copiar literalmente do spec): título "Mire mais alto na sua carreira" (o de hoje, mantido); frase abaixo do título "Você escolhe o alvo. A Artemis te ajuda a acertar." (computador e celular, a mesma); "Primeira vez por aqui?"; botão principal "Criar conta" (só nas boas-vindas do celular); no formulário, logo abaixo do "Entrar" e sem separador, "Primeira vez por aqui?" + `LinkDeTexto` "Criar conta"; sobretítulo visível no topo do painel do computador: "O que você encontra na Artemis" (o mesmo texto que nomeia o carrossel); "Já tenho conta"; "Voltar"; "Ao entrar, você segue o Aviso de Privacidade."; carrossel "O que você encontra na Artemis"; rótulos "Destaque anterior", "Próximo destaque", "Mostrar destaque N: título", "N de 4: título"; trilho "Destaques. Deslize para o lado para ver os outros."; etiqueta "Exemplo"; fonte "RAIS" (sem ano); garantia 2 "Dados sensíveis só com seu consentimento" nos dois tamanhos.
- O comportamento da sessão não muda: `useNoticia`, erro com foco no aviso, `SessaoNaoConfirmada`, `enviouDaqui` e `ENVIO_EM_ANDAMENTO` ficam como estão. `Login.tsx`, `Cadastro.tsx` e a sessão não são tocados.
- Testes de tela fixam a largura com `definirLargura` (`src/testes/largura.ts`): 1280 computador, 390 celular.
- Sem dado pessoal real: só `@example.com`.

## Pontos de atenção da revisão

Cada linha tem o teste na tarefa dona.

1. Rolagem antes do layout (largura do item 0 no jsdom e no primeiro paint): o contador não pode virar `NaN` nem sair de 1 a 4. (T2)
2. Girar o celular ou redimensionar entre as larguras no meio do login: o que ela digitou (e-mail, senha) e a vista escolhida não se perdem. (T6)
3. Erro que some no começo do novo envio não devolve a tela às boas-vindas. (T6)
4. Fonte ampliada (200%) e tela de 320 px: nenhum texto do destaque ou botão fica cortado nem sai da tela (reflow do WCAG 2.2, medido no e2e). (T7)
5. Leitor de tela: o primeiro destaque não é anunciado ao abrir a tela; só as trocas são. Mini telas não são lidas. (T1, T3)

---

### Task 1: `Carrossel` (computador), no catálogo

**Arquivos:**
- Criar: `src/ui/componentes/Carrossel.tsx`, `src/ui/componentes/Carrossel.test.tsx`
- Modificar: `src/ui/catalogo/exemplosBasicos.tsx` (ou o arquivo de exemplos que já agrupa componentes parecidos; seguir o padrão do catálogo)

**Interfaces:**
- Produz: `export interface ItemDoCarrossel { chave: string; titulo: string; conteudo: ReactNode }` e `export function Carrossel({ rotulo, itens }: { rotulo: string; itens: ItemDoCarrossel[] }): JSX.Element`. Quem usa passa `conteudo` já pronto (secão, título, texto e mini tela); o `Carrossel` só põe o grupo, os controles e a região viva.

- [ ] **Passo 1: testes que falham** em `Carrossel.test.tsx`, com 4 itens de exemplo:
  - `it('começa no destaque 1 e mostra "1 de 4"')`: um `group` com nome "1 de 4: <título 1>" e `aria-roledescription` "destaque"; `section` com nome "O que você encontra na Artemis" e `aria-roledescription` "carrossel"; só um grupo na árvore.
  - `it('"Próximo destaque" avança e do 4 volta ao 1')` e `it('"Destaque anterior" do 1 vai ao 4')`.
  - `it('o ponto "Mostrar destaque 3: título" leva ao 3 e só ele tem aria-current')`; pontos e setas medem `>= 44` e `>= 48` px por classe (`size-11`, `size-12`).
  - `it('o foco continua no botão clicado depois da troca')`: `document.activeElement` é o botão.
  - `it('a região viva é polite e não tem o destaque quando a tela abre')`: a região (`aria-live="polite"`) existe desde o primeiro render; a troca muda o texto dentro dela.
  - `it('não troca sozinho')`: `vi.useFakeTimers()`, avançar 60 s, continua "1 de 4".
  - `it('axe passa')`.
- [ ] **Passo 2: ver falhar.** `npx vitest run src/ui/componentes/Carrossel.test.tsx`. Esperado: FAIL (módulo não existe).
- [ ] **Passo 3: implementar `Carrossel`** em `Carrossel.tsx`. Estado `indice` (`useState(0)`); `ir(i)` usa `(i + itens.length) % itens.length`. O grupo ativo tem `key={item.chave}` para remontar e animar com `motion-safe:animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both]`. Os controles ficam fora do `div aria-live="polite"` e do grupo. Ponto: `button` com `aria-current="true"` só no atual. Contador "N de 4" (texto visível). Cores: `texto-sobre-acao` sobre `marca`; ponto inativo com borda e fundo transparente (não texto). Contorno de foco: `focus-visible:outline-texto-sobre-acao` nos controles, porque o foco padrão tem a cor do fundo do painel.
- [ ] **Passo 4: ver passar**, mesmo comando.
- [ ] **Passo 5: catálogo.** Exemplo de `Carrossel` num fundo `marca`, com 4 itens de texto. Rodar `npx vitest run src/ui/catalogo`. Esperado: PASS (o teste do catálogo exige o título `Carrossel`).
- [ ] **Passo 6: portões e commit.** `git add src/ui/componentes/Carrossel* src/ui/catalogo` e `git commit -m "feat: carrossel de destaques para o computador"`.

### Task 2: `CarrosselDeslizante` (celular), no catálogo

**Arquivos:**
- Criar: `src/ui/componentes/CarrosselDeslizante.tsx`, `src/ui/componentes/CarrosselDeslizante.test.tsx`
- Modificar: o arquivo de exemplos do catálogo (o mesmo da T1)

**Interfaces:**
- Consome: `ItemDoCarrossel` da T1 (importar o tipo).
- Produz: `export function CarrosselDeslizante({ rotulo, itens }: { rotulo: string; itens: ItemDoCarrossel[] }): JSX.Element`.

- [ ] **Passo 1: testes que falham:**
  - `it('o trilho é uma lista focável com o rótulo "Destaques. Deslize para o lado para ver os outros."')`: `getByRole('list', { name })` com `tabindex="0"`.
  - `it('cada item é um listitem com um grupo "N de 4: título" dentro')`: `queryAllByRole('listitem')` tem 4, e o `role="group"` não está no próprio `li`.
  - `it('o contador acompanha a rolagem')`: definir `clientWidth` do trilho (getter) em 300 e `fireEvent.scroll` com `scrollLeft = 300`, esperar "2 de 4"; `scrollLeft = 900` → "4 de 4"; `scrollLeft = 5000` → "4 de 4" (limite).
  - `it('com largura 0 o contador continua em "1 de 4"')` (atenção 1: nunca `NaN`).
  - `it('os pontos são aria-hidden')`.
  - `it('axe passa')`.
- [ ] **Passo 2: ver falhar.**
- [ ] **Passo 3: implementar.** `ul` com `tabIndex={0}`, `overflow-x-auto snap-x snap-mandatory` e barra escondida (`[scrollbar-width:none]`), item `shrink-0 snap-center basis-full`. No `onScroll`: `const largura = trilho.clientWidth; const i = largura > 0 ? Math.round(trilho.scrollLeft / largura) : 0;` limitado a `0..itens.length - 1`. Contador não é região viva. Pontos: ponto atual `marca`, os outros `destaque` (elementos gráficos).
- [ ] **Passo 4: ver passar.** **Passo 5: catálogo** com o exemplo (fundo `fundo`). **Passo 6: portões e commit** `feat: carrossel de destaques para deslizar no celular`.

### Task 3: destaques e mini telas

**Arquivos:**
- Criar: `src/ui/entrada/destaques.ts`, `src/ui/entrada/MiniTelas.tsx`, `src/ui/entrada/MiniTelas.test.tsx`, `src/ui/entrada/destaques.test.ts`
- Modificar: `src/ui/contraste.test.ts` (pares novos), `src/ui/catalogo/` (seção de exemplos das mini telas)

**Interfaces:**
- Produz: `export type ChaveDoDestaque = 'salarios' | 'oraculo' | 'rede' | 'dados'`; `export interface Destaque { chave: ChaveDoDestaque; secao: string; titulo: string; texto: string; textoCurto: string }`; `export const DESTAQUES: readonly Destaque[]` (4, na ordem do spec); `export function MiniTela({ chave, compacta }: { chave: ChaveDoDestaque; compacta: boolean }): JSX.Element` (`compacta` = versão do celular: textos do quadro 22 e garantias do celular).

- [ ] **Passo 1: testes que falham:**
  - `destaques.test.ts`: `DESTAQUES` tem 4, na ordem salarios, oraculo, rede, dados, com os títulos, textos e textos curtos do spec (comparar com as cadeias literais do spec).
  - `MiniTelas.test.tsx`: `it.each` das 4 chaves × `compacta` verdadeiro e falso: o contêiner tem `aria-hidden="true"` e contém a etiqueta "Exemplo"; `it('a mini tela de salário diz "RAIS" e não "2025"')`; `it('a de dados mostra as 3 garantias; "Dados sensíveis só com seu consentimento" nas duas versões')`; `it('não tem imagem')` (`container.querySelector('img')` é nulo).
  - `contraste.test.ts`: adicionar `['destaque', 'marca']` (texto secundário do painel) e `['texto-sobre-acao', 'marca']` já existe. Esperado: o teste novo passa se o par tem 4,5:1; se falhar, parar e voltar à spec (não inventar token).
- [ ] **Passo 2: ver falhar** (`npx vitest run src/ui/entrada src/ui/contraste.test.ts`).
- [ ] **Passo 3: implementar** `destaques.ts` (só dados) e `MiniTelas.tsx` (HTML e tokens; faixa salarial com `faixa-meio` e `faixa-fim`; valores R$ 4.800 e R$ 3.900 a R$ 6.200; o post da Ana). Os textos das mini telas: quadro 21 (completa) e quadro 22 (compacta), com "RAIS" sem o ano.
- [ ] **Passo 4: ver passar. Passo 5: catálogo** com as 4 mini telas lado a lado. **Passo 6: portões e commit** `feat: destaques e mini telas decorativas da tela Entrar`.

### Task 4: `EstruturaComPainel`

**Arquivos:**
- Criar: `src/ui/componentes/EstruturaComPainel.tsx`, `src/ui/componentes/EstruturaComPainel.test.tsx`
- Modificar: o catálogo

**Interfaces:**
- Produz: `export function EstruturaComPainel({ children, painel }: { children: ReactNode; painel: ReactNode }): JSX.Element`. Fica em `lg`: o principal vem primeiro no DOM, e o painel é um `aside` à direita.

- [ ] **Passo 1: testes que falham:** o principal é o `main#conteudo` com `tabIndex={-1}` (como na `EstruturaPublica`, para o foco da troca de tela); o `aside` vem depois dele no DOM; o painel tem as classes `bg-marca` e `rounded-[2rem]` (32 px; o token `rounded-cartao` é 24 px, e o raio não é cor, então o valor arbitrário passa no lint); axe passa; a marca (`Marca`) aparece no principal.
- [ ] **Passo 2: ver falhar.** **Passo 3: implementar** com grade de duas colunas a partir de `lg`, `px-seguro`, `safe-area-inset` como a `EstruturaPublica`, `flex-1` (nunca `min-h-dvh`, regra do design system). **Passo 4: passar. Passo 5: catálogo. Passo 6: portões e commit** `feat: moldura de duas colunas para as telas públicas com painel`.

### Task 5: Entrar no computador

**Arquivos:**
- Criar: `src/ui/entrada/FormularioDeEntrar.tsx`, `src/ui/entrada/PainelDeDestaques.tsx`
- Modificar: `src/ui/telas/Entrar.tsx`, `src/ui/telas/Entrar.test.tsx`

**Interfaces:**
- Consome: `Carrossel`, `ItemDoCarrossel` (T1), `DESTAQUES`, `MiniTela` (T3), `EstruturaComPainel` (T4).
- Produz: `FormularioDeEntrar({ descricao, email, senha, aoMudarEmail, aoMudarSenha, aoEnviar, erro, avisoRef, enviando, noticia, enviandoDeOutro })` (props com os nomes que `Entrar.tsx` já usa hoje: não renomear estado; o componente só desenha); `PainelDeDestaques({ compacto }: { compacto: boolean })`.

- [ ] **Passo 1: ajustar e escrever testes que falham** em `Entrar.test.tsx` (com `definirLargura(1280)` no `beforeEach` de Entrar):
  - Trocar o primeiro teste: `h1` "Mire mais alto na sua carreira" (já é o do teste atual), a frase "Você escolhe o alvo. A Artemis te ajuda a acertar."; `link` "Aviso de Privacidade" com `href="/privacidade"`; `link` "Criar conta" com `href="/criar-conta"` (continua) e o texto "Primeira vez por aqui?" no lugar de "Ainda não tem conta?"; axe passa; só há um carrossel (`getAllByRole('region', { name: 'O que você encontra na Artemis' })` tem 1).
  - `it('o formulário vem antes do painel na ordem do DOM')`.
  - Conferir que **nenhum** outro teste de Entrar precisou mudar além de título, descrição, link e a largura. Se algum precisar, parar e avisar (o comportamento da sessão não muda).
  - Teste de `CriarConta.test.tsx` que navega para Entrar: ajustar só o título esperado, se existir.
- [ ] **Passo 2: ver falhar.**
- [ ] **Passo 3: implementar.** Extrair o JSX do formulário de `Entrar.tsx` para `FormularioDeEntrar` sem mudar a lógica; `Entrar.tsx` mantém `useNoticia`, `useLogin`, o estado e o `useEffect` do foco no aviso. No computador, `Entrar` devolve `EstruturaComPainel` com `FormularioDeEntrar` e `PainelDeDestaques`. Sai o `Cartao`. Sem separador: logo abaixo do botão, `<p>Primeira vez por aqui? <LinkDeTexto>Criar conta</LinkDeTexto></p>`. `PainelDeDestaques` mostra o sobretítulo visível "O que você encontra na Artemis" (o `Carrossel` ganha `rotuloVisivel`, que nomeia a região por `aria-labelledby`). Rodapé com `LinkDeTexto`. `TELA_LARGA` decide pelo `useTelaLarga()`; o celular, nesta tarefa, segue com o formulário atual (a T6 troca).
- [ ] **Passo 4: ver passar** (`npx vitest run src/ui/telas src/ui/App.test.tsx`). **Passo 5: portões e commit** `feat: tela Entrar com formulário e destaques no computador`.

### Task 6: Entrar no celular (boas-vindas, formulário, travas)

**Arquivos:**
- Criar: `src/ui/entrada/BoasVindas.tsx`
- Modificar: `src/ui/telas/Entrar.tsx`, `src/ui/telas/Entrar.test.tsx` (ou um `Entrar.celular.test.tsx` novo para ficar abaixo de 400 linhas; seguir o padrão `Tela.assunto.test.tsx` do repo)

**Interfaces:**
- Consome: `CarrosselDeslizante` (T2), `PainelDeDestaques` (T5, `compacto`), `FormularioDeEntrar` (T5).
- Produz: `BoasVindas({ aoEntrar, botaoRef })` (bloco centralizado com `TituloDeSecao` — o `h1` visível e a frase —, o carrossel com cartões `marca` de `min-h-85`, e no rodapé `BotaoLink` primário "Criar conta" e `Botao` `contorno` "Já tenho conta"; 40 px da marca e 28 px entre a frase e o carrossel); em `Entrar.tsx`, `type Vista = 'inicial' | 'formulario' | 'boasVindas'`.

- [ ] **Passo 1: testes que falham** (`definirLargura(390)`):
  - `it('abre nas boas-vindas, sem formulário')`: há "Já tenho conta" e o link "Criar conta"; não há o campo E-mail; o `h1` e a frase são visíveis e vêm antes do carrossel, e os botões depois dele; os cartões têm fundo `marca` e `min-h-85`.
  - `it('"Já tenho conta" mostra o formulário e leva o foco ao h1')`, com a mesma frase do computador e o botão "Voltar".
  - `it('"Voltar" mostra as boas-vindas e leva o foco a "Já tenho conta"')`.
  - `it.each` das condições que abrem direto o formulário: sessão terminou (`expirou`), conta criada, cadastro por ver, erro de login, envio em andamento (de outra tela), dúvida da sessão (`SessaoNaoConfirmada` visível). Reaproveitar as montagens dos testes de computador para cada uma.
  - `it('o erro que some no começo do novo envio não devolve às boas-vindas')` (atenção 3).
  - `it('ao girar de 390 para 1280 no meio do login, e-mail e senha digitados continuam')` e o inverso (atenção 2), com `definirLargura`.
  - `it('depois de "Voltar", a notícia não puxa o formulário de volta')`.
  - axe nas duas vistas.
- [ ] **Passo 2: ver falhar.**
- [ ] **Passo 3: implementar.** `const [vista, setVista] = useState<Vista>('inicial')`; `precisaDoFormulario = Boolean(noticia || erro || enviando || duvida)` (`duvida` vem de `useSessao()`); durante a renderização, `if (vista === 'inicial' && precisaDoFormulario) setVista('formulario')`. Vista efetiva: `'boasVindas'` quando `vista` é `'inicial'` ou `'boasVindas'`, `'formulario'` caso contrário. O foco usa `ref` do título e do botão, em `useEffect` ao mudar a vista (não no primeiro render). O estado dos campos continua em `Entrar`, para sobreviver à troca de vista e de largura.
- [ ] **Passo 4: ver passar. Passo 5: portões e commit** `feat: boas-vindas e formulário de Entrar no celular`.

### Task 7: e2e, acessibilidade na CI

**Arquivos:**
- Modificar: `e2e/telas.ts`, `e2e/fixture.ts`, `e2e/axe.spec.ts`, `e2e/wcag22.spec.ts`, `testes/telas-e2e.test.ts`; `e2e/api.ts` só se faltar rota simulada

**Interfaces:**
- Produz: `Tela` ganha `estados?: EstadoDaTela[]`, com `EstadoDaTela { nome: string; projetos?: readonly ('celular' | 'desktop' | 'safari-celular' | 'safari-desktop')[]; preparar?: (page: Page) => Promise<void>; titulo: string | RegExp }`; a fixture `abrir(tela, estado?)`.

- [ ] **Passo 1: testes que falham:** em `testes/telas-e2e.test.ts`, `it('todo estado de tela tem nome único e título')` e que `Entrar` tem o estado "formulário (celular)". Rodar `npx vitest run testes/telas-e2e.test.ts`. Esperado: FAIL.
- [ ] **Passo 2: implementar** em `telas.ts`: `titulo` de Entrar continua "Mire mais alto na sua carreira" (computador e formulário do celular); as boas-vindas do celular já têm o mesmo `h1` visível, então a linha **Entrar** as cobre nos projetos de celular; o estado novo é só "formulário (celular)", que toca em "Já tenho conta" e espera o `h1`. A fixture e os specs percorrem os estados; o `desktop` não roda os de celular.
- [ ] **Passo 3: rodar** `npx vitest run testes/telas-e2e.test.ts` (passa) e depois `npm run a11y` (precisa de `npx playwright install chromium webkit` na primeira vez). Esperado: axe, WCAG 2.2 (alvos de 24 px, reflow a 320 px) e Lighthouse sem violação grave nas duas vistas (atenção 4). Se o reflow a 320 px ou o zoom a 200% falhar, corrigir o CSS do componente e voltar ao passo 1 da tarefa dona.
- [ ] **Passo 4: commit** `test: estados de Entrar no celular na acessibilidade da CI`.

### Task 8: docs, revisão e PR

**Arquivos:**
- Modificar: `docs/design-system.md` (tabela de componentes: `EstruturaComPainel`, `Carrossel`, `CarrosselDeslizante`; regras de movimento do carrossel e o foco no painel), `AGENTS.md` do repo (a seção "Cuidados": vista do celular só em memória e travada; largura decidida em JS), `README.md` só se citar a tela

- [ ] **Passo 1: atualizar os docs** (nomes e regras exatamente como saíram do código).
- [ ] **Passo 2: portões completos** (lint, tipos, testes, build, `npm run a11y`).
- [ ] **Passo 3: revisão da branch inteira** com `superpowers:requesting-code-review`, critério `codigo-limpo.md` do orquestrador; corrigir o que for real.
- [ ] **Passo 4: PR rascunho** para `staging`: `git push -u origin feat/68-entrar-com-destaques`; `gh pr create --draft --base staging` com título `feat: Entrar com os destaques da Artemis` e `Closes #68`. Descrição com o risco R2, o que os testes cobrem e o resultado de `npm run a11y`.
- [ ] **Passo 5: PR no `artemishub_docs`.** Procurar duplicata (`gh search issues --owner ArtemisHubApp "Entrar frontend arquitetura"`), criar a issue (`docs: tela Entrar com destaques na arquitetura do frontend`, labels `tipo: docs`, `semana-7`, `prioridade: média`, responsável Amanda), worktree `docs/<nº>-entrar-com-destaques`, atualizar `arquitetura/frontend.md`, PR para `staging` com `Closes #<nº>`. Os dois PRs se citam.

### Task 9: topo e rodapé do formulário no celular (ajuste de 09/12)

**Arquivos:**
- Modificar: `src/ui/componentes/Icone.tsx` (ícone `voltar`), `src/ui/componentes/BotaoDeIcone.tsx` (variante `barra`: 48 px, sem fundo, hover `fundo-alternativo`), `src/ui/telas/Entrar.tsx` (moldura do formulário no celular), `src/ui/catalogo/exemplosBasicos.tsx`, `docs/design-system.md`
- Testes: `src/ui/componentes/BotaoDeIcone.test.tsx` (se existir; senão o teste do catálogo cobre), `src/ui/telas/Entrar.celular.test.tsx`

- [x] **Passo 1: testes que falham.** Em `Entrar.celular.test.tsx`: a seta "Voltar" não tem texto visível e é o primeiro focável da tela; a marca está na mesma barra que a seta; o Aviso de Privacidade vem depois do `form`, fora dele, com `text-sm` e `text-texto-suave`; a ordem título, frase, e-mail, senha, "Entrar", "Criar conta". No `BotaoDeIcone`: a variante `barra` tem `size-12` e `hover:bg-fundo-alternativo`, sem borda.
- [x] **Passo 2: ver falhar.** `npm test -- --run src/ui/telas/Entrar.celular.test.tsx src/ui/componentes`.
- [x] **Passo 3: código.** Ícone `voltar`, variante `barra`, e no `Entrar` a vista `formulario` com a barra (seta à esquerda, `Marca` `pequena` no centro), o `FormularioDeEntrar` com `comRodape={false}` e o `RodapeDePrivacidade` preso no pé (`main` com `flex-1` e o conteúdo em `flex-1`). O computador e as boas-vindas não mudam.
- [x] **Passo 4: catálogo e docs.** `BotaoDeIcone` `barra` e o ícone `voltar` no `/catalogo`; `docs/design-system.md` com a variante e o ícone.
- [x] **Passo 5: portões e commit.** `npm run lint`, `npm run tipos:conferir`, `npm test -- --run`, `npm run build`; commit `feat: topo e rodapé do formulário de Entrar no celular`. No fim, `npm run a11y`.

### Task 10: Criar conta com o painel no computador (aprovado em 09/12)

**Arquivos:**
- Modificar: `src/ui/telas/CriarConta.tsx` (moldura pela largura), `src/ui/App.tsx` (rota de Criar conta fora de `TelasPublicas`), `AGENTS.md` (Cuidados), `docs/design-system.md` (`EstruturaComPainel` também em Criar conta)
- Testes: `src/ui/telas/CriarConta.test.tsx`

- [x] **Passo 1: testes que falham.** No computador: marca no topo do `main`, título "Criar conta" em `text-[2.75rem]`, formulário antes do `aside`, um carrossel só, sem `Cartao`, axe. No celular: sem `aside`, com o `Cartao`. Foco no mesmo campo quando a largura cruza o `lg`.
- [x] **Passo 2: ver falhar.** `npm test -- --run src/ui/telas/CriarConta.test.tsx`.
- [x] **Passo 3: código.** `CriarConta` escolhe `EstruturaComPainel` (com `PainelDeDestaques`) ou `EstruturaPublica` + `Cartao` por `useTelaLarga`; rota fora de `TelasPublicas`.
- [x] **Passo 4: docs.** `AGENTS.md` e `docs/design-system.md`.
- [x] **Passo 5: portões e commit.** `npm run lint`, `npm run tipos:conferir`, `npm test -- --run`, `npm run build`; commit `feat: Criar conta com o painel de destaques no computador`. No fim, `npm run a11y`.

### Task 11: Criar conta com o padrão de Entrar, no computador e no celular (aprovado em 09/12)

**Arquivos:**
- Criar: `src/ui/componentes/LinkDeIcone.tsx`, `src/ui/componentes/EstruturaComBarra.tsx` (a moldura do formulário no celular, que Entrar também passa a usar), `src/ui/componentes/estiloDaBarra.ts` e os testes
- Modificar: `src/ui/componentes/CaixaDeAceite.tsx` (uma linha, `name`, `erro`), `src/ui/componentes/BotaoDeIcone.tsx` (classes da `barra` partilhadas), `src/ui/formularios/Cadastro.tsx` e `errosDoCadastro.ts` (aceite na conferência), `src/ui/telas/CriarConta.tsx` (moldura do celular, frase, botão habilitado), `src/ui/catalogo/exemplosBasicos.tsx`, `docs/design-system.md`, `AGENTS.md` (Cuidados)
- Testes: `src/ui/componentes/CaixaDeAceite.test.tsx`, `src/ui/componentes/LinkDeIcone.test.tsx`, `src/ui/telas/CriarConta.test.tsx`

- [x] **Passo 1: testes que falham.** Os da seção "Criar conta: o padrão de Entrar" da spec.
- [x] **Passo 2: ver falhar.** `npm test -- --run src/ui/componentes/CaixaDeAceite.test.tsx src/ui/componentes/LinkDeIcone.test.tsx src/ui/telas/CriarConta.test.tsx`.
- [x] **Passo 3: código.** `LinkDeIcone`; `CaixaDeAceite` numa linha, com `name` e `erro`; o aceite como campo na conferência do `useCadastro` (mensagem "Marque o aceite para criar sua conta.", ordem nome, e-mail, senha, aceite); `CriarConta` sem `disabled`, com a frase, e no celular a barra (seta para Entrar, `Marca` `pequena`) e o formulário direto no `fundo`. O computador só muda no conteúdo do formulário.
- [x] **Passo 4: catálogo e docs.** `LinkDeIcone` e a `CaixaDeAceite` com erro no `/catalogo`; `docs/design-system.md`; `AGENTS.md`.
- [x] **Passo 5: portões e commit.** `npm run lint`, `npm run tipos:conferir`, `npm test -- --run`, `npm run build`; commit `feat: Criar conta com o padrão de Entrar no computador e no celular`. No fim, `npm run a11y` e os prints das duas telas (com e sem o erro do aceite).
