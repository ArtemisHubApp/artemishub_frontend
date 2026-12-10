# Modo noturno: tema escuro em todas as telas

Issue: [frontend#80](https://github.com/ArtemisHubApp/artemishub_frontend/issues/80). Tamanho S3 (toca todas as telas,
todos os componentes, o PWA e a CI de acessibilidade), risco R1 (visual, reversível, sem dado pessoal e sem rota nova).

Referência visual: canvas "Artemis: telas mínimas", seção "Modo noturno: todas as telas" (cada quadro "· noturno" é a
versão escura do quadro claro na mesma posição), quadro 26 (tokens, regras e contrastes) e quadro 4 (Minha conta com
Aparência). As decisões abaixo (seções 1 a 8 do pedido) já foram aprovadas e não são reabertas aqui; esta spec diz
**como** elas entram no código e o que o código mostrou que ainda falta decidir. As decisões da revisão estão na seção "Decisões da revisão"; as cores dos gráficos, na seção própria.

## Objetivos

- Todas as telas e todos os componentes funcionam no claro e no escuro, com a troca feita só nos valores dos tokens.
- Minha conta ganha o grupo **Aparência** (Automático, Claro, Escuro; padrão Automático).
- Atalho lua/sol de 44 px no topo das telas logadas, de Entrar e de Criar conta.
- O tema certo está no `<html>` antes da primeira pintura.
- `theme-color` e favicon acompanham o tema.
- Contraste conferido em teste para os dois temas; axe em cada tela nos dois temas.

## Fora do escopo

- Guardar a preferência na conta (backend).
- A versão definitiva do logo para fundo escuro.
- Redesenho de qualquer tela: o claro fica como está, salvo onde a regra de um token muda de nome sem mudar de cor.

## Como funciona

### Domínio, aplicação e adaptador

- `src/dominio/tema.ts` (puro): `type Preferencia = 'automatico' | 'claro' | 'escuro'`, `type Tema = 'claro' | 'escuro'`,
  `resolverTema(preferencia, sistemaEscuro): Tema`, `alternar(tema): Preferencia` (o atalho grava `claro` ou `escuro`,
  nunca `automatico`), `lerPreferencia(valorGuardado): Preferencia` (qualquer valor estranho vira `automatico`).
- `src/aplicacao/tema/`: `PortaDoTema` (ler e gravar a preferência; saber e observar se o sistema está escuro; aplicar o
  tema), `TemaProvider` (estado `preferencia` e `tema` resolvido; reage à troca do sistema quando está em Automático) e
  `useTema()`.
- `src/adaptadores/temaNoNavegador.ts`: `localStorage` (chave `artemis:tema`), `matchMedia('(prefers-color-scheme: dark)')`,
  `document.documentElement.dataset.tema`, `<meta name="theme-color">` e o `href` do favicon. Falha do storage (modo
  privado, cota) não quebra nada: vale Automático e a escolha dura só a sessão da aba.
- `src/main.tsx` liga o `TemaProvider` por fora do `BrowserRouter` (o tema vale também antes do login e no catálogo).
- A preferência é do aparelho, não da conta: sair, entrar ou trocar de conta não a muda. Não é dado pessoal.

### Sem piscar

Hoje o `Caddyfile` **não envia CSP**. Mesmo assim a solução não depende de script inline, para não travar uma CSP futura:

- `public/tema.js`, script clássico e bloqueante no `<head>` do `index.html`, **antes** do CSS: lê `artemis:tema`, resolve
  com `matchMedia` e põe `data-tema` no `<html>` e o `content` do `theme-color`. Funciona com `script-src 'self'`, sem hash
  para manter. Tem umas 10 linhas e repete a regra de `resolverTema`; um teste roda o `tema.js` no jsdom com cada
  combinação (preferência × sistema) e compara com `resolverTema`, para as duas cópias não divergirem.
- O `main.tsx` não precisa reaplicar antes do `render`: o adaptador só lê o que o `tema.js` já pôs e assume dali.
- O `tema.js` entra no precache do service worker (já coberto pelo `globPatterns` `**/*.js`), e `testes/build.test.ts`
  confere que o `dist/index.html` o carrega antes da folha de estilo.

### CSS

- Os tokens continuam no `@theme static` de `src/ui/estilo.css` (valores do claro). Um bloco
  `[data-tema='escuro'] { --color-…: …; color-scheme: dark; }` redefine os valores do escuro. O seletor é por atributo, e
  não só `:root`, para o catálogo poder mostrar um pedaço da página no escuro dentro de um `div data-tema="escuro"`.
- O fundo escuro é uma cor sólida (`#121214`), sem degradê (ajuste de 10/12/2026: o brilho roxo saiu).
- Lint: nada muda. O `estilo.test.ts` continua aceitando cor literal só em `estilo.css`.

### Tokens

Os valores do pedido (seção 2), sem reabrir. O que o código obriga a ajustar:

| Token | Claro | Escuro | Observação |
|---|---|---|---|
| `marca-escura` | `#25031a` → **`#53063a`** | `#53063a` | Valor claro muda, como aprovado. Hoje só a sombra do `dialog` (`backdrop:bg-marca-escura/50`) usa; ela fica um pouco mais clara. |
| `acao-texto` (novo) | `#a60c0b` | `#f2c2d2` | Aprovado. |
| `borda-acao` | `#a60c0b59` | `#a60c0b59` | O quadro noturno da Pílula usa o mesmo valor. |
| `faixa-meio` | `#d08a98` | `#d08a98` | Aprovado (meio do degradê da faixa). |
| `titulo` (novo) | `#a60c0b` | `#f4f2f3` | Todos os títulos em serifa. Decisão 1. |
| `erro` (novo) | `#a60c0b` | `#ff9a8f` | Texto de erro, sempre com ícone e mensagem. Decisão 2. |
| `item-ativo` (novo) | `#a60c0b` | `#53063a` | Fundo do item ativo dos menus; texto `texto-sobre-acao`. Decisão 3. |
| `borda-peca` (novo) | `transparent` | `#8c8892` | Borda de etiqueta, pílula, balão e cartão sobre fundo parecido. Decisão 4. |
| `texto-sobre-marca-suave` (novo) | `#e9cfd9` | `#e9cfd9` | Texto secundário sobre o painel da marca (`PainelDeDestaques`, `Carrossel`), que hoje usa `destaque` e sumiria no escuro. Aprovado em 10/12/2026. |
| `faixa-fim` | `#6e1a1a` | **`#d6302e`** | Fim do degradê da faixa (regra de gráficos). |
| `detalhe` | `#ff6b5e` | `#ff6b5e` | Decorativo, nunca texto. |
| gráficos | — | — | Família `grafico-`: ver "Cores dos gráficos". |
| sombras | ameixa | iguais | No escuro somem no fundo, sem prejuízo; ficam como estão. |

### Regras levadas para as classes

A troca de valores não basta onde hoje o mesmo token faz dois papéis. Cada caso vira uma regra, aplicada em todo o código:

1. **Painel da marca** (fundo ameixa com texto creme: `EstruturaComPainel`, cartões do `PainelDeDestaques`, `Toast`,
   painel da `LateralDaRede`, hover de `Botao` primário, `BotaoDeIcone` enviar, `BotaoDoSite` e do botão de publicar da
   Rede): `bg-marca` → `bg-marca-escura`. No claro a cor é a mesma (`#53063a`).
2. **Estado ligado** (`Pilula` ligada, `CartaoDeAlvo` marcado, `FiltroSuspenso` com escolha): fundo `marca` com texto
   `fundo` no lugar de `texto-sobre-acao` (mesma cor no claro, `#f5f2e9`; no escuro vira rosa claro com texto quase preto,
   como no quadro noturno da Pílula).
3. **Vermelho como texto** (`text-acao`, 57 usos): links, sobretítulos, aba ativa como texto, mediana do gráfico e ícones
   sobre fundo claro → `acao-texto`; títulos em serifa → `titulo`; erro → `erro`.
4. **Vermelho como fundo** (`bg-acao`): continua `acao` (botão principal, "pular para o conteúdo", etiqueta de prazo
   urgente, barras de progresso). Ícone sobre ele usa `texto-sobre-acao`.
5. **`style` calculado e SVG**: o `style` só leva posição e largura (conferido: nenhuma cor). SVG usa `currentColor`
   ou `var(--color-…)` (`BoasVindas` do onboarding já usa `var(--color-destaque)`). As cores dos gráficos saem da seção
   abaixo.
6. **Logo**: `Marca` lê o tema resolvido (`useTema`) e, no escuro, mostra o emblema claro
   (`marca/emblema-escuro.png`: figura creme `#f4f2f3`, flecha e estrela no vermelho do logo) e o nome em imagem,
   como no claro (`marca/nome-escuro.png`: "artemis" vermelho e "• HUB" creme); o texto alternativo continua um só. As boas-vindas do onboarding usam
   `marca/emblema-grande-escuro.png`. (Antes era o emblema ameixa num círculo creme; trocado a pedido, em 10/12/2026.)

### Gráficos

Referência: Mercado › Salários · noturno. No escuro, toda barra e toda faixa passa de 3:1 contra o cartão (`#1e1e22`).
Nenhuma barra usa ameixa, o vermelho da marca (`#a60c0b` dá 2,3:1) nem `destaque`; o vermelho dos gráficos é `#d6302e`
(3,42:1). Os gráficos são decorativos (`aria-hidden`), e o texto ao lado diz os números.

| Peça (arquivo) | Claro hoje | Escuro |
|---|---|---|
| Faixa de mercado (`GraficoDaFaixa`) | degradê `superficie-suave` → `faixa-meio` → `faixa-fim` | `#9a6a8c` → `#d08a98` → `#d6302e` |
| Mediana da faixa (`GraficoDaFaixa`) | círculo `marca`, borda 4 px `superficie` | círculo `#f4f2f3`, borda 4 px `#1e1e22` (`superficie`) |
| P25 e P75 (`GraficoDaFaixa`) | traço `superficie` com anel `borda-campo` | traço `#121214` com contorno claro de 1,5 px |
| Faixa fina da vaga (`FaixaDaVaga`) e marca da mediana | barra `destaque`, traço `marca` | barra `#9a6a8c`, traço `#121214` com contorno claro de 1,5 px |
| Mulheres e homens (`MulheresEHomens`) | as duas barras `acao` (o quadro claro tem Homens em `#53063a`) | Mulheres `#d6302e`, Homens `#9a6a8c` |
| Barras de progresso (`CartaoDoAlvo`, `CartaoDeRetomar`, linha da `BarraDaFlecha`) | `acao` | `#d6302e` |
| Barras da experiência | não existem no código hoje | selecionada `#d6302e`, as outras `#9a6a8c` (quando a tela entrar) |
| Ícone sobre fundo colorido (✓ da etapa concluída no `Roadmap`) | `texto-sobre-acao` sobre `acao` | a cor que dá contraste com o fundo da etapa |

Contrastes conferidos contra `#1e1e22`: `#9a6a8c` 3,81:1, `#d08a98` 6,15:1, `#d6302e` 3,42:1, `#f4f2f3` 14,9:1. O traço
`#121214` dá 4,29:1 sobre `#9a6a8c` e 3,85:1 sobre `#d6302e`, e o contorno `#f4f2f3` separa o traço do cartão.

### Bordas das peças

Etiqueta (`EtiquetaDoPrazo`), `Pilula`, `FiltroSuspenso`, balão (`Mensagem`), `Cartao` e os cartões de Vagas, Academia,
Rede, Mercado e Início levam a `borda-peca`. No claro ela é transparente, então o claro não muda; no escuro passa de 3:1.

- Peça sem borda hoje: `border border-borda-peca`. A borda transparente ocupa 1 px no claro; para não mexer no tamanho,
  ela entra como `ring-1 ring-inset ring-borda-peca` (sombra, sem espaço no layout).
- Peça que já tem borda própria no claro (`border-borda` dos cartões): a borda própria fica e o anel
  `ring-1 ring-inset ring-borda-peca` é desenhado logo dentro dela. No claro o anel é transparente; no escuro a linha
  visível é a de `#8c8892`, como nos quadros noturnos.
- A `Pilula` desligada segue o quadro noturno dela: borda `borda-acao`, sem `borda-peca`. A ligada também não precisa dela: o rosa claro já contrasta com o fundo.

### Aparência em Minha conta

Bloco "Aparência" depois de "Sessão" (posição do quadro 4), com `Opcoes` (`multipla={false}`, `pilulas`): Automático,
Claro, Escuro, e a `dica` "Automático segue o tema do seu celular ou computador.". Muda na hora, sem botão de salvar. Novo
componente `Aparencia` em `src/ui/conta/` (a tela `Conta` já está grande).

### Atalho

Componente novo `BotaoDoTema` (`src/ui/componentes`), sobre o `BotaoDeIcone`: 44 px, borda fina (`borda-campo`), ícone
`lua` no claro (`aria-label="Ativar modo escuro"`) e `sol` no escuro (`aria-label="Ativar modo claro"`). Dois ícones novos
no `Icone`. Ao tocar, grava `claro` ou `escuro` (equivale a escolher em Aparência; o grupo de Minha conta acompanha).

Onde fica:

- `Estrutura`, computador: à direita do cabeçalho (`header` com a trilha "Artemis Hub › tela").
- `Estrutura`, celular: no cabeçalho, entre a `Marca` e o `AtalhoDaConta`.
- Entrar e Criar conta, computador (`EstruturaComPainel`): na linha da marca, à direita.
- Entrar e Criar conta, celular: canto direito da barra do topo da `EstruturaComBarra` (o lado oposto ao "Voltar") e na
  barra das boas-vindas de Entrar (o quadro 22 noturno também o tem lá).
- Fora dele: Aviso de Privacidade, `ConexaoDaSessao` e Onboarding seguem o tema, sem atalho (não estão no pedido).

### Acessibilidade na CI

- `e2e/axe.spec.ts`, `wcag22.spec.ts` e `layout.spec.ts`: cada tela de `telasAuditadas()` roda duas vezes, com
  `page.emulateMedia({ colorScheme: 'light' | 'dark' })` antes de abrir (o padrão é Automático, então o sistema decide).
  O nome do teste ganha "· claro" ou "· escuro". O Lighthouse roda só no claro (o tempo da CI dobraria; o contraste já
  é coberto pelo axe).
- Exceção do axe com tema: o tipo de `EXCECOES_DO_AXE` ganha `tema?` opcional; continua exigindo regra, tela e motivo.

### Contraste

`src/ui/contraste.test.ts` passa a ler os dois blocos de `estilo.css` e roda cada par nos dois temas, com os pares novos:
`acao-texto` sobre `fundo`, `superficie` e `superficie-suave`; `texto-sobre-acao` sobre `marca-escura`; `fundo` sobre
`marca` (estado ligado); `texto` sobre `destaque`; o foco sobre todo fundo; `borda-campo` sobre `superficie` e
`superficie-suave` (3:1); `titulo` sobre `fundo`, `superficie` e `superficie-suave`; `erro` sobre `fundo`, `superficie` e
`superficie-suave`; `texto-sobre-acao` sobre `item-ativo`; `borda-peca` sobre `fundo`, `superficie` e `superficie-suave`
(3:1, só no escuro: no claro ela é transparente); e, só no escuro, cada cor de gráfico contra `superficie` (3:1) e o traço contra
as barras (3:1). Um teste também confere que nenhum token do escuro ficou sem valor (todo
`--color-*` do claro existe no bloco escuro ou está numa lista explícita de "igual nos dois").

### Catálogo

- O catálogo mostra cada exemplo duas vezes, lado a lado (estreito: um embaixo do outro), num `div data-tema="claro"` e
  num `div data-tema="escuro"`, cada um com `bg-fundo text-texto`. O teste do catálogo passa a conferir os dois.
- `Tokens.tsx` mostra as duas colunas de valor.
- As molduras em iframe (`/catalogo/estrutura`, `/catalogo/estrutura-publica`) aceitam `?tema=escuro`, e o catálogo
  mostra os dois iframes.

### PWA

- `index.html`: `<meta name="theme-color" content="#f5f2e9">` continua (o `tema.js` troca para `#121214`).
- Manifesto: `theme_color` e `background_color` continuam do claro, porque o manifesto não varia com o tema (decisão 5). `testes/build.test.ts` passa a conferir também o par escuro contra o token.
- Favicon: o `tema.js` e o adaptador trocam o `href` para `marca/favicon-escuro.png` no escuro.

## Inventário (tirado do código, `origin/staging` em 8406d75)

Cada item é conferido nos dois temas no catálogo ou no e2e; o plano agrupa os arquivos por tarefa.

### Telas e rotas (`src/ui/App.tsx`)

| Rota | Tela | Estados a conferir |
|---|---|---|
| `/entrar` | `Entrar` | computador (`EstruturaComPainel` + `PainelDeDestaques`, `Carrossel`); celular: boas-vindas (`entrada/BoasVindas`, `CarrosselDeslizante`, `MiniTelas`) e formulário (`EstruturaComBarra`, `FormularioDeEntrar`); erro, notícia, `SessaoNaoConfirmada` |
| `/criar-conta` | `CriarConta` | computador e celular, `Cadastro`, `CaixaDeAceite` com erro, `SessaoNaoConfirmada` |
| `/privacidade` | `Privacidade` | `EstruturaPublica` (`TelasPublicas`) |
| (abertura) | `ConexaoDaSessao` | espera e falha (`FalhaDeConexao`) |
| `/boas-vindas` | `Onboarding` | `EstruturaDoOnboarding`, `onboarding/BoasVindas` (SVG), `PassoDaPergunta` com `BarraDaFlecha`, `CartaoDeAlvo`, `Opcoes`, `PorQuePerguntamos`, `PassoExtra` (dados de impacto), `Resumo` |
| `/alvos` | `Inicio` | sem alvo (`EscolhaDeAlvo`, `CartaoDeRetomar`), com alvo (`TopoDoAlvo`, `CartaoDoAlvo`, `Roadmap`, `PontoDePartida`), `LugarNoMercado`, `BlocoEscuro`, `BlocoDaRede`, `SobretituloDoBloco`, `Saudacao` |
| `/oraculo/:id?` | `Oraculo` | `ColunaDasConversas`, `SuasConversas`, `ListaDeConversas`, `CartaoDaConversa`, `HistoricoDaConversa`, `Mensagem`, `TextoFormatado`, `CampoDePergunta`, `AvisoDoEnvio`, `PainelLateral` (celular), currículo: `EnvioDeCurriculo`, `IndicadorDoCurriculo`, `PainelDeConferencia` (lendo, conferir, guardado), `MinhasConversas` |
| `/conta` | `Conta` | `Dado`, `NomeDaConta`, `EdicaoDoNome`, **Aparência** (nova), `MeuCurriculo`, `SeuPerfil`, `SeusDadosDeImpacto`, confirmações de apagar |
| `/mercado` | `Mercado` | `AbasDoMercado`, `CampoDeCargo`, `SeuSalario`, `GraficoDaFaixa`, `MulheresEHomens`, `BarraDeNegociacao` |
| `/vagas` | `Vagas` | `FiltrosDasVagas`, `FolhaDasVagas`, `CartaoDaVaga`, `FaixaDaVaga`, `EtiquetaDoPrazo`, `CarregarMais`, `EsqueletoDosCartoes` |
| `/academia` | `Academia` | computador e celular, `InscricoesFechando`, `CartaoDaOportunidade` (faixa por tipo), `FolhaDaAcademia`, filtros |
| `/rede` | `Rede` | feed, `NovaPublicacao` (com imagem), `Publicacao`, `Comentarios`, exclusão, `FiltrosDaRede`, `LateralDaRede`, salvas, vazio, `Toast` |
| abas "em breve" | `EmBreve` | — |
| todas logadas | `AvisoDeContaTrocada`, `NovaVersao` (`AvisoDeNovaVersao`) | — |

### Molduras e navegação

`Estrutura` (cabeçalho do computador e do celular, link "Pular para o conteúdo"), `EstruturaPublica`,
`EstruturaComPainel`, `EstruturaComBarra`, `EstruturaDoOnboarding`, `MenuLateral`, `NavegacaoInferior`,
`classesDoItem` (item ativo em `item-ativo`), `AtalhoDaConta`, `estiloDaBarra`.

### Componentes de `src/ui/componentes` (todos)

`AreaDeTexto`, `AtalhoDaConta`, `Aviso`, `AvisoAnunciado`, `AvisoDeNovaVersao`, `BarraDaFlecha`, `Botao` (e
`BotaoLink`), `BotaoDeIcone`, `BotaoDoSite`, `BotaoFiltros`, `BotaoSalvar`, `CaixaDeAceite`, `Campo`, `CampoDeBusca`,
`CampoDePergunta`, `CampoDeSenha`, `Carrossel`, `CarrosselDeslizante`, `Cartao`, `Dado`, `Estrutura`,
`EstruturaComBarra`, `EstruturaComPainel`, `EstruturaPublica`, `EtiquetaDoPrazo`, `FalhaDeConexao`, `FiltroSuspenso`,
`FolhaDeFiltros`, `Icone`, `LinkDeIcone`, `LinkDeTexto`, `LinkExterno`, `ListaDeConversas`, `Marca`, `Mensagem`,
`MenuLateral`, `NavegacaoInferior`, `Opcoes`, `PainelLateral`, `Pilula`, `Saudacao`, `Seletor`, `TextoFormatado`,
`TituloDeSecao`, `Toast`. Novo: `BotaoDoTema`.

### Fora das telas

`index.html` (`theme-color`, favicon, `tema.js`), `pwa.ts` (manifesto), `public/marca` (favicon escuro),
`src/ui/catalogo/*`, `e2e/*.spec.ts`, `e2e/axe.ts`, `src/ui/contraste.test.ts`, `testes/build.test.ts`,
`docs/design-system.md`, `AGENTS.md` (o cuidado do tema na CI).

## Testes (TDD, antes do código)

- `dominio/tema.test.ts`: resolver, alternar e ler valor guardado (inclusive lixo).
- `TemaProvider`: Automático acompanha a troca do sistema; Claro e Escuro não; gravar atualiza o `<html>`.
- `temaNoNavegador`: storage que lança erro não quebra; `theme-color` e favicon trocam.
- `tema.js` × `resolverTema`: as 9 combinações iguais.
- `BotaoDoTema`: nome acessível e ícone por tema; tocar alterna; presente nas molduras listadas.
- `Aparencia`: três rádios, Automático marcado por padrão, escolha aplica na hora, dica ligada por `aria-describedby`.
- `Marca`: no escuro, emblema e nome em versão clara e um só nome acessível.
- `contraste.test.ts`: pares dos dois temas e nenhum token escuro faltando.
- `estilo.test.ts`: um teste falha se algum `.tsx` de `src/ui` ainda usar `bg-marca` com `text-texto-sobre-acao` no mesmo
  elemento, ou `text-acao` (regras 1 e 3), para o vermelho como texto não voltar.
- Catálogo: cada exemplo aparece nos dois temas.
- e2e: axe, WCAG 2.2 e layout nos dois temas.

## Documentação

- `docs/design-system.md`: tabela de tokens com as duas colunas, as regras desta spec (painel, ligado, vermelho só como
  fundo, borda das peças, erro, gráficos, logo), `BotaoDoTema`, `Aparencia` e como testar nos dois temas.
- `AGENTS.md` do frontend: cor de texto vermelha proibida (`acao-texto`), `tema.js` e a CI nos dois temas.
- artemishub_docs: issue própria e PR em `arquitetura/frontend.md` (tema no aparelho, `tema.js`, tokens nos dois temas),
  com os PRs citados um no outro.
- ADR: não proposto. É uma funcionalidade de interface dentro do design system existente, sem mudança de arquitetura, stack
  ou processo. Se a equipe achar que a regra "preferência só no aparelho" merece registro, entra como ADR curto no PR do docs.

## Decisões da revisão (10/12/2026)

1. **`titulo`** (novo): `#a60c0b` / `#f4f2f3`, em todos os títulos em serifa.
2. **`erro`** (novo, a linha "erro (texto)" da tabela): `#a60c0b` / `#ff9a8f`. Sempre com ícone e mensagem escrita, nunca
   só a cor.
3. **`item-ativo`** (novo): `#a60c0b` / `#53063a`, com o texto do item em `texto-sobre-acao` nos dois temas.
4. **`borda-peca`** (novo): `transparent` / `#8c8892`. O claro não muda; `borda-campo` não é usada nos dois temas no lugar
   dela.
5. **Ícone e favicon:** o manifesto continua claro (ícone instalado e tela de abertura). Só o favicon e o `theme-color`
   mudam. Favicon escuro: emblema claro, com flecha e estrela vermelhas, num disco `#121214` (`public/marca/favicon-escuro.png`). **O ícone escuro do
   app instalado fica para quando existir a versão do logo para fundo escuro** (fora de escopo, seção 8).
6. `public/tema.js` externo e bloqueante no `<head>`, sem script inline: aprovado.
7. Painéis e hover dos botões vermelhos em `marca-escura`; texto do estado ligado em `fundo`: aprovado.

Princípio que vale para todo o resto: **o tema claro não muda.**

## Cores dos gráficos (aprovadas em 10/12/2026)

Nove tokens, todos com o prefixo `grafico-` e o claro **idêntico** ao de hoje (claro / escuro). Criados e cobertos pelo
`contraste.test.ts` desde a Tarefa 1, inclusive os das barras da experiência, que ainda não existem no código.

| Token | Claro (hoje) | Escuro | Onde |
|---|---|---|---|
| `grafico-forte` | `#a60c0b` | `#d6302e` | Mulheres, experiência selecionada, barras de progresso |
| `grafico-suave` | `#a60c0b` | `#9a6a8c` | Homens (no claro as duas barras são vermelhas hoje e continuam) |
| `grafico-trilho` | `#e9cfd9` | `#9a6a8c` | Faixa fina da vaga, experiência não selecionada |
| `grafico-faixa-inicio` | `#f2e2e8` | `#9a6a8c` | Começo do degradê da faixa (hoje `superficie-suave`) |
| `grafico-ponto` | `#53063a` | `#f4f2f3` | Círculo da mediana (a borda segue `superficie`) |
| `grafico-traco` | `#ffffff` | `#121214` | Traços de P25 e P75 |
| `grafico-contorno` | `#8a6a78` | `#f4f2f3` | Contorno dos traços de P25 e P75 |
| `grafico-traco-mediana` | `#53063a` | `#121214` | Traço da mediana na faixa fina da vaga |
| `grafico-contorno-mediana` | `transparent` | `#f4f2f3` | Contorno desse traço (no claro ele não tem) |

O traço da mediana da vaga continua diferente dos de P25 e P75 no claro: a mediana é a referência principal da faixa e
precisa se destacar. Por isso `grafico-traco-mediana` e `grafico-contorno-mediana` ficam.

### Diferenças conhecidas entre o quadro e o código

- **Homens em Mulheres e homens:** o quadro claro pinta a barra de Homens em ameixa (`#53063a`); o código pinta as duas
  em vermelho (`acao`). Fica como o código faz hoje (`grafico-suave` claro = `#a60c0b`), para decidir depois, sem mudar
  o claro agora.
- **Barras da experiência:** estão nos quadros, não no código. Seguem a regra (`grafico-forte` e `grafico-trilho`)
  quando a tela entrar.

## Ajustes de 10/12/2026: fundo neutro e cor por tipo na Academia

Pedidos depois da aprovação do plano; os valores acima já estão trocados.

- **Fundo neutro no escuro** (frontend#80): `fundo` `#121214` sólido, `fundo-alternativo` `#18181b`, `superficie`
  `#1e1e22`, `superficie-suave` `#2a2a30`, `texto` e `titulo` `#f4f2f3`, `texto-suave` `#b4b0b6`, `borda-campo` e
  `borda-peca` `#8c8892`, `borda` `#ffffff1f` (branco a 12%). Ficam `destaque` `#3b1530`, `acao-texto` `#f2c2d2` e
  `marca` `#e9cfd9`. O `theme-color` e o favicon escuro seguem `#121214`. O rosa da marca fica só nos acentos (links,
  eyebrows, rótulos, ícones, marca). O vermelho só aparece nos botões (`#a60c0b`) e nos gráficos (`#d6302e`).
  Contrastes no `contraste.test.ts`: texto/fundo 16,8; texto/superfície 14,9; secundário/fundo 8,8; secundário/superfície
  suave 6,7; borda/superfície 4,8; borda/superfície suave 4,1.
- **Cor por tipo na Academia** (frontend#81): `tipo-curso` `#f6dde6`/`#6b2a4f`, `tipo-programa` `#efdcef`/`#552558`,
  `tipo-projeto` `#e6e4e8`/`#44444c`, `tipo-evento` `#f2ebdf`/`#5c4458`, num mapa único (`src/ui/academia/coresDoTipo.ts`)
  usado no fundo do cartão do carrossel e na faixa do topo da grade. O nome do tipo continua escrito; nenhum tipo é
  vermelho; as cores são só da Academia. Vagas não aparecem na Academia e ficam com o cinza do projeto no mapa.
  Três tokens de apoio, com os valores pedidos: `tipo-texto` `#a60c0b`/`#f4f2f3` (nome do tipo), `tipo-titulo`
  `#53063a`/`#ffffff` (título no carrossel) e `tipo-anel` `transparent`/`#f4f2f3` (anel de 2 px do botão redondo "Ver no
  site" no escuro). O título da grade fica no corpo (`superficie`), como está. Contraste: no claro, `#53063a` ≥ 11:1 e
  `#a60c0b` ≥ 6:1 sobre as 4 cores; no escuro, `#ffffff` ≥ 8:1 e `#f4f2f3` ≥ 7,8:1 (7,78 sobre o evento, por isso o
  teste aceita 7,75).
- **Títulos em serifa de seção e de cartão** (aprovado na revisão das telas): os que usavam `text-marca` passam a
  `titulo-marca`, `#53063a` no claro (como hoje) e `#f4f2f3` no escuro. O token `titulo` (`#a60c0b`/`#f4f2f3`) segue nos
  títulos que já eram vermelhos no claro. O avatar com a inicial, num círculo, continua `marca`.
