# Modo noturno: tema escuro em todas as telas

Issue: [frontend#80](https://github.com/ArtemisHubApp/artemishub_frontend/issues/80). Tamanho S3 (toca todas as telas,
todos os componentes, o PWA e a CI de acessibilidade), risco R1 (visual, reversível, sem dado pessoal e sem rota nova).

Referência visual: canvas "Artemis: telas mínimas", seção "Modo noturno: todas as telas" (cada quadro "· noturno" é a
versão escura do quadro claro na mesma posição), quadro 26 (tokens, regras e contrastes) e quadro 4 (Minha conta com
Aparência). As decisões abaixo (seções 1 a 8 do pedido) já foram aprovadas e não são reabertas aqui; esta spec diz
**como** elas entram no código e o que o código mostrou que ainda falta decidir (seção "Pendências").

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
- O fundo escuro com o brilho roxo (`radial-gradient(1200px 700px at 85% -10%, #3a0a2c 0%, #140a13 60%)`) fica numa
  variável `--imagem-do-fundo` (no claro, `none`), usada no `body`. O token `fundo` continua uma cor (`#140a13`), porque o
  Tailwind e o teste de contraste precisam de cor.
- Lint: nada muda. O `estilo.test.ts` continua aceitando cor literal só em `estilo.css`.

### Tokens

Os valores do pedido (seção 2), sem reabrir. O que o código obriga a ajustar:

| Token | Claro | Escuro | Observação |
|---|---|---|---|
| `marca-escura` | `#25031a` → **`#53063a`** | `#53063a` | Valor claro muda, como aprovado. Hoje só a sombra do `dialog` (`backdrop:bg-marca-escura/50`) usa; ela fica um pouco mais clara. |
| `acao-texto` (novo) | `#a60c0b` | `#f2c2d2` | Aprovado. |
| `borda-acao` | `#a60c0b59` | `#a60c0b59` | O quadro noturno da Pílula usa o mesmo valor. |
| `faixa-meio` | `#d08a98` | `#d08a98` | Aprovado (faixa P25–P75). |
| `faixa-fim`, `detalhe` | iguais | iguais | Decorativos, nunca texto. |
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
   sobre fundo claro → `acao-texto`. Títulos em serifa e erro: ver Pendências 1 e 2.
4. **Vermelho como fundo** (`bg-acao`): continua `acao` (botão principal, "pular para o conteúdo", etiqueta de prazo
   urgente, barras de progresso). Ícone sobre ele usa `texto-sobre-acao`.
5. **Gráficos e `style` calculado**: o `style` só leva posição e largura (conferido: nenhuma cor). SVG usa
   `currentColor` ou `var(--color-…)` (`BoasVindas` do onboarding já usa `var(--color-destaque)`). A mediana do
   `GraficoDaFaixa` passa a `acao-texto`; a marca da mediana em `FaixaDaVaga` também.
6. **Logo**: `Marca` lê o tema resolvido (`useTema`) e, no escuro, mostra o emblema dentro de um círculo
   `texto-sobre-acao` (creme nos dois temas) e o nome "Artemis Hub" em texto (`font-titulo`, cor `texto`); o texto
   alternativo continua um só.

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
`superficie-suave` (3:1); e o par de erro. Um teste também confere que nenhum token do escuro ficou sem valor (todo
`--color-*` do claro existe no bloco escuro ou está numa lista explícita de "igual nos dois").

### Catálogo

- O catálogo mostra cada exemplo duas vezes, lado a lado (estreito: um embaixo do outro), num `div data-tema="claro"` e
  num `div data-tema="escuro"`, cada um com `bg-fundo text-texto`. O teste do catálogo passa a conferir os dois.
- `Tokens.tsx` mostra as duas colunas de valor.
- As molduras em iframe (`/catalogo/estrutura`, `/catalogo/estrutura-publica`) aceitam `?tema=escuro`, e o catálogo
  mostra os dois iframes.

### PWA

- `index.html`: `<meta name="theme-color" content="#f5f2e9">` continua (o `tema.js` troca para `#140a13`).
- Manifesto: `theme_color` e `background_color` continuam do claro, porque o manifesto não varia com o tema (ver
  Pendência 4). `testes/build.test.ts` passa a conferir também o par escuro contra o token.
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
`classesDoItem` (item ativo: ver Pendência 3), `AtalhoDaConta`, `estiloDaBarra`.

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
- `Marca`: no escuro, nome em texto e um só nome acessível.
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

## Pendências: preciso da sua decisão antes do plano

O pedido diz para perguntar antes de criar token além de `acao-texto`. O código mostrou quatro lugares onde a troca só de
valores não alcança o que foi aprovado sem um token novo:

1. **Títulos em serifa.** Hoje são `text-acao` (vermelho) no claro; no escuro a regra manda `texto`. Nenhum token existente
   é vermelho no claro e quase branco no escuro. Proposta: token **`titulo`** (`#a60c0b` / `#f6f0f4`). Alternativa sem
   token: títulos em `acao-texto` (rosa claro `#f2c2d2` no escuro), o que contraria a regra 3.
2. **Erro.** A tabela aprovada tem a linha "erro (texto)" (`#a60c0b` / `#ff9a8f`), mas hoje o erro usa `text-acao`.
   Proposta: token **`erro`** com esses valores. Confirma que essa linha já vale como token aprovado?
3. **Item ativo do menu.** `classesDoItem` usa `bg-acao` no claro; no escuro a regra manda `marca-escura`. Proposta: token
   **`item-ativo`** (`#a60c0b` / `#53063a`).
4. **Borda das peças sobre fundo parecido** (etiqueta, pílula, balão, cartão). A regra manda `borda-campo` só no escuro; no
   claro essas peças não têm borda. Proposta: token **`borda-peca`** (`transparent` / `#927f8d`), para não mudar o claro.
   Alternativa sem token: borda `borda-campo` nos dois temas, o que muda o visual do claro.
5. **Ícone do app instalado.** O manifesto do PWA não varia com o tema: o ícone na tela inicial e a cor da janela de
   abertura ficam os do claro. O que dá para trocar é o favicon (aba do navegador) e o `theme-color` (barra do navegador e
   do app aberto). Proponho isso, com um `favicon-escuro.png` feito do emblema dentro do círculo creme sobre `#140a13`
   (o mesmo tratamento provisório da `Marca`). Serve?
