# Design system Artemis

Tokens em `src/ui/estilo.css`, componentes em `src/ui/componentes` e o catálogo em `/catalogo` (só com `npm run dev`).
Visual do protótipo aprovado, com a paleta e o logo do site.

## Tokens

O Tailwind 4 gera as classes a partir do `@theme`. O prefixo do token é o do Tailwind (`--color-`, `--font-`,
`--radius-`, `--shadow-`) e o resto é o nome pelo uso: `--color-acao` vira `bg-acao`, `text-acao` e `border-acao`.
As cores padrão do Tailwind foram removidas, então só existem as do Artemis.

| Token | Uso | Claro | Escuro |
|---|---|---|---|
| `fundo` | fundo da página (creme; no escuro, grafite quase preto, cor sólida, sem degradê) | `#f5f2e9` | `#121214` |
| `fundo-alternativo` | campo desabilitado, faixas | `#ece6d6` | `#18181b` |
| `superficie` | cartões, menu, campos | `#ffffff` | `#1e1e22` |
| `superficie-suave` | cartão suave | `#f2e2e8` | `#2a2a30` |
| `destaque` | realce rosado: hover do botão suave, conversa aberta e balão da usuária | `#e9cfd9` | `#3b1530` |
| `texto` | texto principal | `#2a1020` | `#f4f2f3` |
| `texto-suave` | texto secundário | `#5a4650` | `#b4b0b6` |
| `marca` | nomes do menu, rótulos; fundo do estado ligado (com texto `fundo`) | `#53063a` | `#e9cfd9` |
| `marca-escura` | painéis da marca (Entrar, Toast, Rede) e hover dos botões vermelhos | `#53063a` | `#53063a` |
| `texto-sobre-marca-suave` | texto secundário sobre `marca-escura` | `#e9cfd9` | `#e9cfd9` |
| `acao` | só fundo: botão principal, etiqueta urgente | `#a60c0b` | `#a60c0b` |
| `texto-sobre-acao` | texto sobre `acao`, `marca-escura` e `item-ativo` | `#f5f2e9` | `#f5f2e9` |
| `acao-texto` | o vermelho como texto: links, sobretítulos, aba ativa | `#a60c0b` | `#f2c2d2` |
| `titulo` | títulos em serifa | `#a60c0b` | `#f4f2f3` |
| `titulo-marca` | títulos em serifa de seção e de cartão que são ameixa no claro | `#53063a` | `#f4f2f3` |
| `erro` | texto e borda de erro, sempre com ícone ou mensagem escrita | `#a60c0b` | `#ff9a8f` |
| `item-ativo` | fundo do item ativo dos menus | `#a60c0b` | `#53063a` |
| `detalhe` | coral, só decoração, nunca texto | `#ff6b5e` | `#ff6b5e` |
| `borda`, `borda-acao`, `borda-campo` | bordas (a do campo tem 3:1 sobre a superfície) | ameixa a 10%, vermelho a 35%, `#8a6a78` | `#ffffff1f`, vermelho a 35%, `#8c8892` |
| `botao-contorno`, `botao-suave` | fundo dos botões de contorno e suaves (#84) | `#ffffff`, `#f5f2e9` | `#3d1f31` nos dois |
| `botao-contorno-hover`, `botao-suave-hover` | hover desses botões | `#f2e2e8`, `#e9cfd9` | `#4f2a40` nos dois |
| `borda-botao` | borda desses botões | vermelho a 35% | transparente |
| `borda-peca` | borda de etiqueta, pílula, balão e cartão sobre fundo parecido; só aparece no escuro | `transparent` | `#8c8892` |
| `foco` | contorno de foco (`:focus-visible`) | `#53063a` | `#f2c2d2` |
| `tipo-curso`, `tipo-programa`, `tipo-projeto`, `tipo-evento` | só na Academia: fundo do cartão do carrossel e faixa do topo do cartão da grade, pelo mapa único `src/ui/academia/coresDoTipo.ts`; o nome do tipo continua escrito | `#f6dde6`, `#efdcef`, `#e6e4e8`, `#f2ebdf` | `#6b2a4f`, `#552558`, `#44444c`, `#5c4458` |
| `tipo-texto`, `tipo-titulo` | nome do tipo e título sobre a cor do tipo (no escuro, sem rosa) | `#a60c0b`, `#53063a` | `#f4f2f3`, `#ffffff` |
| `tipo-anel` | anel de 2 px do botão redondo "Ver no site" no carrossel, para o vermelho se separar do cartão escuro | `transparent` | `#f4f2f3` |
| `faixa-meio`, `faixa-fim` | meio e fim do degradê da faixa salarial | `#d08a98`, `#6e1a1a` | `#d08a98`, `#d6302e` |
| `grafico-faixa-inicio` | começo do degradê da faixa salarial | `#f2e2e8` | `#9a6a8c` |
| `grafico-forte` | Mulheres, experiência selecionada, barras de progresso | `#a60c0b` | `#d6302e` |
| `grafico-suave` | Homens | `#a60c0b` | `#9a6a8c` |
| `grafico-trilho` | faixa fina da vaga, experiência não selecionada | `#e9cfd9` | `#9a6a8c` |
| `grafico-ponto` | círculo da mediana | `#53063a` | `#f4f2f3` |
| `grafico-traco`, `grafico-contorno` | traços de P25 e P75 e o contorno deles | `#ffffff`, `#8a6a78` | `#121214`, `#f4f2f3` |
| `grafico-traco-mediana`, `grafico-contorno-mediana` | traço da mediana na faixa da vaga e o contorno dele | `#53063a`, `transparent` | `#121214`, `#f4f2f3` |

Os valores do escuro ficam no bloco `[data-tema='escuro']` de `estilo.css`; o claro se repete em `[data-tema='claro']`
(um teste confere que é igual ao `@theme`). O tema é o atributo `data-tema` do `<html>`. Nenhum componente escolhe cor
por tema: trocam só os valores. No escuro, nenhum texto é vermelho (2,4:1 no fundo).

Fontes: `font-texto` (DM Sans 400, 500 e 700) e `font-titulo` (DM Serif Display), servidas pelo app.
Raios: `rounded-campo` (16 px), `rounded-cartao` (24 px) e `rounded-pilula`. Sombras: `shadow-cartao`, `shadow-flutuante` e `shadow-painel` (preta, só para as mini telas sobre o painel `marca` de Entrar, onde a sombra roxa some).
Espaços: a escala padrão do Tailwind (múltiplos de 4 px) e `--spacing-navegacao` (6rem), o espaço que a navegação inferior ocupa; abaixo de 64rem ele vira `scroll-padding-bottom`, para o foco nunca ficar atrás dela. Quebra: `lg` = 64rem (1024 px), menu lateral daí para cima; `useTelaLarga` usa o mesmo valor.

Abaixo de 390 px (`24.375rem`), o `Cartao` usa 16 px de respiro e a `EstruturaPublica` 12 px de margem, para o aceite do cadastro caber numa linha.

Largura: a `Estrutura` põe toda tela logada numa coluna centralizada de até 100rem (`max-w-400`), no eixo da navegação
inferior; as telas não definem largura própria.

Altura: o `#raiz` é uma coluna com a altura da janela, e as molduras (`Estrutura`, `EstruturaPublica`) usam `flex-1`,
não `min-h-dvh`, para o aviso de versão nova não criar rolagem.

Movimento: `--ease-saida` (`cubic-bezier(.16, 1, .3, 1)`), `--duracao-estado` (180 ms, cor e marcação), `--duracao-elemento` (400 ms, entrada de um passo, `@keyframes entrar`: sobe 24 px com opacidade, em grupo) e `--duracao-flecha` (900 ms, a flecha do progresso e o `@keyframes anel`). Com `prefers-reduced-motion`, a regra global zera tudo.

Carrossel: nenhum troca sozinho (sem `setInterval`, sem autoplay, sem botão de pausa). O `Carrossel` anima a entrada do destaque com `@keyframes entrar` sob `motion-safe:`, então com movimento reduzido nem começa; o `CarrosselDeslizante` só rola, e a regra global já põe `scroll-behavior: auto`.

Foco no painel `marca`: o contorno padrão tem a cor `foco`, igual ao fundo `marca`, e some. Os controles dentro do painel usam `outline-texto-sobre-acao`; é regra de quem fica sobre o painel, não um token novo.

Utilitários: `rodape-do-onboarding` (botões do onboarding fixos no rodapé abaixo de 64rem, acima da área segura; rolam com a página em tela baixa), `rodape-do-chat` (o campo de pergunta fica fixo acima da navegação em telas com 32rem de altura ou mais; com o teclado do celular aberto, a `Estrutura` tira a navegação e põe em `--fundo-do-chat` a altura que o teclado cobre, medida por `useTeclado`),
`px-seguro` (margem lateral de 16 px, 32 px a partir de `sm`, ou a área segura, se maior) e `inset-x-seguro` (a navegação inferior longe do recorte com o celular deitado).

Contraste: `src/ui/contraste.test.ts` confere 4,5:1 em todos os pares de texto e fundo usados, nos dois temas, e 3:1 nas bordas e nos gráficos do escuro. Par novo entra lá. Token de cor novo precisa do valor escuro (ou entrar na lista dos iguais nos dois temas).

## Modo noturno

Cada token de cor tem um valor no claro (`@theme`) e outro no escuro (bloco `[data-tema='escuro']` de `estilo.css`). O
app põe `data-tema="claro"` ou `"escuro"` no `<html>`; nenhum componente escolhe cor por tema (nada de `dark:`).

- **Preferência:** Automático (segue o sistema), Claro ou Escuro, no aparelho (`localStorage`, chave `artemis:tema`),
  nunca na conta. `public/tema.js` aplica o tema, a `theme-color` e o favicon antes da primeira pintura e repete a regra
  de `src/dominio/tema.ts` (o `temaJs.test.ts` confere que dizem o mesmo). Depois, quem aplica é o `TemaProvider`
  (`useTema`), pelo adaptador `temaNoNavegador`. Sair da conta não apaga a escolha.
- **Onde ela escolhe:** `Aparencia` em Minha conta (depois de Sessão) e o `BotaoDoTema` no topo das telas logadas, de
  Entrar e de Criar conta (lua ativa o escuro, sol ativa o claro).
- **Fundo neutro:** no escuro, fundos e superfícies são grafite (`#121214`, `#18181b`, `#1e1e22`, `#2a2a30`), sem
  degradê; o rosa e o vinho ficam nos acentos.
- **Vermelho só como fundo:** `acao` é fundo de botão (e o vermelho `#d6302e` dos gráficos). Texto vermelho no claro usa
  `acao-texto` (links, sobretítulos, ícones), `titulo` ou `erro`; no escuro eles ficam rosa claro, quase branco ou
  salmão. O `estilo.test.ts` reprova `text-acao`.
- **Títulos em serifa:** `titulo` ou `titulo-marca`, quase brancos no escuro; nunca `text-marca` (teste de guarda).
- **Erro** nunca só por cor: sempre com a mensagem escrita.
- **Painéis da marca, toast e hover dos botões vermelhos:** `marca-escura` (vinho nos dois temas), com texto
  `texto-sobre-acao` e o secundário em `texto-sobre-marca-suave`. **Estado ligado** (pílula, cartão de alvo): `bg-marca
  text-fundo`. **Item ativo do menu:** `item-ativo`.
- **Bordas das peças:** cartões, balões e etiquetas levam `ring-1 ring-inset ring-borda-peca`, transparente no claro.
- **Gráficos:** só `grafico-*` e `faixa-*`, com 3:1 contra o cartão no escuro (teste de guarda).
- **Academia:** cor por tipo (`tipo-*`) num mapa único, `src/ui/academia/coresDoTipo.ts`.
- **Logo no escuro:** as mesmas peças do claro em versão clara (`marca/emblema-escuro.png`, `emblema-grande-escuro.png`
  e `nome-escuro.png`): o creme no lugar do ameixa, e o vermelho fica. O manifesto do app instalado continua claro.

Como conferir: o catálogo mostra cada peça nos dois temas, lado a lado (a cópia escura é só para ver), e as molduras em
iframe aceitam `?tema=escuro`; `npm run a11y` abre cada tela no claro e no escuro.

## Componentes

| Componente | Variantes e estados |
|---|---|
| `Botao` e `BotaoLink` | `primario`, `contorno`, `suave`; desabilitado e `carregando`. `BotaoLink` navega. Contorno e suave usam os tokens `botao-*` e `borda-botao`: no escuro, ameixa e sem borda, porque o fundo antigo sumia na tela |
| `Campo` | rótulo visível, `dica`, `erro` (ligado por `aria-describedby` e anunciado com `role="alert"`), desabilitado; fonte de 16 px |
| `CaixaDeAceite` | aceite de um documento como frase corrida: a caixa (24 px) num `label` de 44 px de alvo, à esquerda; o texto (15 px) e o link discreto `naFrase` num só `<p>`, que quebra como texto, com o link fora do rótulo para abrir sem marcar a caixa. A 390 px fica numa linha. `name` para a tela focar a caixa recusada; `erro` mostra a mensagem embaixo, alinhada ao texto, em `acao` e negrito, com `role="alert"`, e põe `aria-invalid` e `aria-describedby` na caixa |
| `LinkDeTexto` | link sublinhado em textos e formulários, alvo de 44 px; `destaque` (negrito, vermelho) e `discreto` (peso normal, cor do texto), usado no aceite |
| `AvisoAnunciado` | `Aviso` de informação cuja região viva entra vazia e recebe o texto em seguida, para ser anunciado sem mover o foco ("Sua sessão terminou", "Conta criada") |
| `FalhaDeConexao` | `Aviso` de erro e botão "Tentar de novo" (ou outro `rotulo`, como "Verificar de novo"); `carregando` (com giro) ou `desabilitado` bloqueiam o botão e `ref` leva o foco ao aviso |
| `EstruturaPublica` | moldura sem menu (entrar, criar conta, aviso, espera pela sessão): marca e `main` centrados |
| `EstruturaComPainel` | moldura de duas colunas das telas públicas com painel (Entrar e Criar conta no computador; quadro 21): à esquerda o `main` (primeiro na leitura), com a marca no topo, o conteúdo centrado em até 400 px e o `rodape` opcional no pé; à direita o `painel` num `aside` `marca` com cantos de 32 px. Não troca de layout sozinha: abaixo de `lg` quem usa devolve a `EstruturaComBarra` |
| `EstruturaComBarra` | moldura dos formulários públicos no celular (quadros 22 e 24): `main#conteudo` com a barra (`voltar` à esquerda, primeiro no Tab; `Marca` `pequena` no centro), o formulário direto no `fundo` e o `rodape` opcional preso no pé, com a área segura no topo e no pé. Entrar e Criar conta abaixo de `lg` |
| `Carrossel` | um destaque por vez para fundo `marca` (computador): grupo "N de 4: título" numa região `polite`, pontos de 44 px ("Mostrar destaque N: título", `aria-current`), contador e setas de 48 px que dão a volta, fora da região viva e sempre na mesma altura (os outros destaques ficam na mesma célula da grade, `invisible`, `aria-hidden` e `inert`, só para reservar a altura do maior); `rotuloVisivel` mostra o `rotulo` no topo e nomeia a região por `aria-labelledby`. Os controles quebram linha com o texto ampliado |
| `CarrosselDeslizante` | destaques lado a lado para deslizar (celular): trilho `ul` focável com `scroll-snap`, o seguinte à mostra, pontos `aria-hidden` e contador que acompanha a rolagem sem ser região viva. Em Entrar (quadro 22), o trilho vai de borda a borda com 20 px de margem, e os cartões são `marca` de 330 px de largura (menos em telas estreitas), `min-h-85` e cantos de 28 px; todos têm a altura do maior |
| `CampoDeSenha` | `Campo` com o olho ("Mostrar senha", `aria-pressed`), botão de 44 px dentro do campo; começa oculta, volta a ocultar no envio, sem correção do teclado; passe o `autocomplete` |
| `AvisoDeNovaVersao` | versão nova do app instalado: `AvisoAnunciado` e o botão "Atualizar" (`contorno`), no topo da página, numa região "Atualização do app", sem caixa; não move o foco nem recarrega sozinho |
| `Saudacao` | linha acima do título do Início, 18 px em peso médio (500), cor `marca` |
| `BotaoDeIcone` | botão de ícone, 44 px, nome acessível em `rotulo`: olho da senha, lápis do nome, fechar. Variante `enviar` (redondo, vermelho, envia o formulário, com `carregando`); variante `barra` (48 px, só o ícone, sem borda e sem fundo, hover em `fundo-alternativo`: a seta "Voltar" do formulário de Entrar no celular); `texto` aparece ao lado a partir de `sm` |
| `LinkDeIcone` | a seta da barra quando ela troca de rota (Criar conta → Entrar, no celular): link só com ícone, com o mesmo visual da variante `barra` (`ESTILO_DA_BARRA`, em `estiloDaBarra.ts`) e nome acessível em `rotulo` |
| `Mensagem` | uma fala, com o nome acima: `usuaria` (à direita, rosado, texto como foi digitado) e `artemis` (à esquerda, creme, com `TextoFormatado`); só endereços `https` viram link |
| `TextoFormatado` | o Markdown das respostas: negrito, itálico, listas, títulos (`h3`, em tamanho de texto) e links `https` (com o domínio ao lado do nome); HTML, imagens e o resto ficam como texto |
| `LinkExterno` | link para fora do app, sublinhado, em outra aba, com `rel="noopener noreferrer"` |
| `CampoDePergunta` | rótulo visível, caixa com o campo e o botão redondo de enviar, `aviso` do envio, contador sempre visível abaixo da caixa, privacidade em seguida; `esperando` e `bloqueado`; `anexo` põe o clipe ("Anexar currículo") ao lado de enviar e `contexto` mostra, acima do rótulo, o que vai junto (o indicador do currículo). Renderiza dois blocos, para ficar fixo dentro do cartão |
| `ListaDeConversas` | links das conversas (a aberta em destaque), "Carregar mais conversas", estados por `children`, lixeira em cada uma (com `aoApagar`, depois de confirmar) e uma linha fina entre as conversas e "Nova conversa" abaixo |
| `PainelLateral` | `dialog` modal à direita; fecha no botão, com Esc ou no fundo, e devolve o foco |
| `Opcoes` | rádios (`multipla={false}`) ou caixas nativos num `fieldset` com `legend` (pode ficar só para o leitor com `legendaEscondida`) e `dica`; círculo desenhado que ganha o visto, 56 px na `lista` e 44 px nas `pilulas`; com `maximo`, as não marcadas desabilitam |
| `BarraDaFlecha` | "Pergunta N de 6" (ou "Extra, opcional") em texto; barra, flecha e alvo decorativos; `acertou` enche o centro e abre o anel duas vezes |
| `Dado` | rótulo e valor em leitura (`dt`/`dd`), com `acao` opcional ao lado; Nome e E-mail em Minha conta |
| `Cartao` | `superficie` e `suave`; é um bloco (`div`), sem região própria |
| `Aviso` | `erro` (vermelho, `role="alert"`) e `informacao` (ameixa, `role="status"`). Só texto em negrito, sem caixa nem borda, para não parecer botão nem campo; `ref` leva o foco até ele (erro de formulário) |
| `TituloDeSecao` | `nivel` 1 (padrão, recebe o foco ao trocar de tela), 2 ou 3; `sobretitulo` e `descricao` opcionais; `tamanho` troca tamanho e entrelinha pela medida do protótipo (Entrar: 44 px no computador, 34 px nas boas-vindas, 38 px no formulário do celular) |
| `Icone` | ícones de traço decorativos, pelo nome (abas, `olho`, `olhoCortado`, `lapis`, `fechar`, `aviao`, `conversas`, `clipe`, `lixeira`, `seta` e `voltar`, a seta para a esquerda) |
| `Marca` | logo `grande`, `media` (boas-vindas de Entrar) e `pequena`; texto alternativo "Artemis Hub" |
| `AtalhoDaConta` | avatar com as iniciais (`dominio/iniciais`) que leva a `/conta`, nome acessível "Minha conta", ativo lá; `lateral` (fim do menu, com o texto) e `topo` (à direita da barra, 44 px) |
| `MenuLateral` | menu de 1024 px para cima, nomes completos, "em breve"; `rodape` vai para o fim; `rotulo` só para o catálogo |
| `NavegacaoInferior` | celular e tablet, nomes curtos de 12 px, cada item com a largura do nome e ao menos 44 px, flutuante sobre a área segura; some com o teclado do celular aberto; `rotulo` só para o catálogo |
| `Pilula` | botão de ligar (`aoClicar`, `aria-pressed`) ou link de navegação (`para`, `aria-current="page"` quando ligada); ligada em `marca`, desligada em `superficie` com borda `borda-acao` e hover `superficie-suave`; 44 px. Filtros da Rede, abas de Salários & Mercado |
| `BotaoSalvar` | "Salvar" ou "Salva" com o marcador (vazio ou cheio), sem borda, `aria-pressed`; `nome` entra no nome acessível ("Salvar a publicação de Ana"); `rotuloSoNaTelaLarga` deixa só o marcador no celular (usado na Rede) |
| `FiltroSuspenso` | visual da `Pilula`, seta que gira ao abrir, "Rótulo (n)" com fundo `superficie-suave` e borda `marca` quando há escolha; abre uma caixa (`role="group"`) com as opções em `Pilula` e "Limpar"; escolha múltipla ou `unico`, ou `secoes` (grupos com rótulo, como Preço e Formato na Academia); `alinhar="direita"` abre a caixa para a esquerda; Esc (que devolve o foco) e clique fora fecham |
| `BotaoFiltros` | no celular, botão de ícone (48 px) que abre a folha de filtros; `aria-haspopup="dialog"`, e o nome acessível e a bolinha dizem quantos estão ligados ("Filtros, 2 ligados"). Vagas e Academia |
| `FolhaDeFiltros` | a folha do celular: diálogo modal que cobre a tela, Esc fecha, foco preso, fundo sem rolagem, rodapé com "Limpar" e o botão com o total; cada tela passa o conteúdo |
| `BotaoDoSite` | link para o site de quem oferece, em nova aba, com "(abre em nova aba)" para o leitor de tela; formas `texto`, `compacto` (Vagas) e `redondo` (só ícone, 52 px, no carrossel da Academia) |
| `CampoDeBusca` | campo com a lupa e o ✕ de limpar; avisa 300 ms depois da última tecla (Enter avisa na hora); acompanha a URL quando ela muda por fora. Rede e Vagas |
| `EtiquetaDoPrazo` | o prazo sempre em texto; urgente (até 7 dias) em `acao` com `texto-sobre-acao`, o resto em `fundo` com `marca` (ou `superficie`, com `sobreCor`, sobre card colorido) |
| `Estrutura` | link para pular ao conteúdo, cabeçalho, menu, atalho da conta (`iniciais`) e `main`; nunca os dois menus |

Todos têm foco visível (contorno ameixa de 3 px afastado 2 px, com 3:1 ou mais sobre todo fundo da paleta, conferido em `contraste.test.ts`; a cor do contorno é fixa em todo elemento, para `transition-colors` não animá-la a partir da cor do texto), alvos de 44 px ou mais e respeitam `prefers-reduced-motion`. Os itens dos dois menus usam a mesma `classesDoItem` (`src/ui/navegacao`).

O título da página ("<tela> · Artemis", sem repetir o nome quando a tela já o tem) e o foco no `h1` ao trocar de tela vêm de
`useTrocaDeTela`, chamado uma vez no `App`. As molduras de página inteira do catálogo são rotas de desenvolvimento
(`/catalogo/estrutura` e `/catalogo/estrutura-publica`), mostradas em iframe sem precisar de sessão.

As peças do currículo (cartão de escolha, painel de conferência, indicador e "Meu currículo") são de uma funcionalidade só e
ficam em `src/ui/curriculo`, montadas com os componentes acima. O painel de conferência é um `dialog` modal de tela cheia no
celular e janela centralizada a partir de `sm`; Esc não o fecha, para não apagar o que ela corrigiu.

As peças do onboarding ficam em `src/ui/onboarding`: `EstruturaDoOnboarding` (moldura sem abas, com "Terminar depois"), `BoasVindas`, `PassoDaPergunta` (número decorativo, pergunta como `h1`, `PorQuePerguntamos` e rodapé), `CartaoDeAlvo` (rádios grandes, o marcado vira ameixa), `PassoExtra`, `Resumo`, `SeuPerfil` e `SeusDadosDeImpacto` (Minha conta) e `CartaoDeRetomar` (Início). Uma coluna abaixo de 64rem e duas a partir dela; conferido a 320, 390 (em pé e deitado), 1024 e 1440 px e com a fonte a 200%, sem rolagem lateral.

## Foco quando algo some

Botão que desaparece ao ser usado ("Tentar de novo") leva o foco antes para o título ou o `main` (`focarTela`), para ele não
cair no `body`. Erro geral de formulário recebe o foco pelo `ref` do `Aviso`.

## Como criar um componente

1. Confira se uma variante de um componente existente resolve. Variante em vez de cópia.
2. Escreva o teste ao lado (`src/ui/componentes/Nome.test.tsx`) e veja falhar.
3. Crie `src/ui/componentes/Nome.tsx`: tudo por props, só tokens, nome acessível, estados (normal, foco, desabilitado,
   carregando, erro) quando couberem. Arquivo com mais de umas 150 linhas é dividido.
4. Ponha um exemplo em `src/ui/catalogo/exemplosBasicos.tsx` ou `exemplosDeNavegacao.tsx`, com `nome` igual ao do
   arquivo. O teste do catálogo falha se faltar.
5. Cor nova? Token novo em `estilo.css` (o catálogo mostra sozinho), linha na tabela acima e, se for de texto, par novo em `contraste.test.ts`.
