# Entrar com os destaques da Artemis: design

Issue: [frontend#68](https://github.com/ArtemisHubApp/artemishub_frontend/issues/68). Referência visual: quadros 21 (computador) e 22 (celular) do canvas
"Artemis: telas mínimas". Tamanho **S3**, risco **R2** (a tela é a do login, mas o comportamento da sessão não muda; o que sobe o risco é o
carrossel acessível, que o leitor de tela e o teclado precisam percorrer sem armadilha).

## Objetivo

A tela de hoje é só o formulário num cartão. A nova mostra, ao lado dele (computador) ou antes dele (celular), o que a Artemis faz, em quatro destaques.
Só frontend: nenhuma rota nova no backend, nenhum schema em `contratos/`.

## Fora de escopo

- "Esqueci minha senha" ([frontend#67](https://github.com/ArtemisHubApp/artemishub_frontend/issues/67)), login com outras contas e mudanças na sessão de Criar conta (mudam a moldura, o aceite e o botão: ver "Criar conta: o padrão de Entrar").
- Troca automática dos destaques (o tweak `autoplay` do canvas só existe para demonstração).

## O que não muda

`useNoticia` (sessão terminou, conta criada, cadastro por ver), o erro do login com foco no aviso, `SessaoNaoConfirmada`, o envio único (`enviando`,
`enviouDaqui`) e `ENVIO_EM_ANDAMENTO` seguem como estão. `Login.tsx`, `Cadastro.tsx` e a sessão não são tocados. Os testes de `Entrar.test.tsx` sobre esses
comportamentos continuam passando; só mudam os que citam o texto antigo (título e "Criar conta", ver Testes).

## Proposta de componentes e arquivos

`EstruturaPublica` **não muda**: Criar conta, Privacidade e a espera pela sessão continuam nela. A moldura nova é um componente à parte, para não
arriscar as outras telas.

| Arquivo | O que é |
|---|---|
| `src/ui/componentes/EstruturaComPainel.tsx` | Moldura de duas colunas. `children` é o principal (esquerda, primeiro na leitura) e `painel` é o `aside` (direita, fundo `marca`, cantos de 32 px, a partir de `lg`). Abaixo de `lg`, `painel` não é renderizado. |
| `src/ui/componentes/Carrossel.tsx` | Carrossel de computador: um destaque por vez, setas, pontos, contador e região viva. Genérico: recebe `rotulo` e `itens` (`titulo`, `conteudo`). |
| `src/ui/componentes/CarrosselDeslizante.tsx` | Carrossel de celular: lista com rolagem horizontal e `scroll-snap`, pontos indicativos e contador. Mesma forma de dados. |
| `src/ui/entrada/destaques.ts` | Os quatro destaques: seção, título, texto longo e texto curto. Só dados. |
| `src/ui/entrada/MiniTelas.tsx` | As quatro mini telas decorativas (`aria-hidden`), com a etiqueta "Exemplo". |
| `src/ui/entrada/PainelDeDestaques.tsx` | Liga `destaques.ts` e `MiniTelas` ao `Carrossel` (computador) ou ao `CarrosselDeslizante` (celular). |
| `src/ui/entrada/FormularioDeEntrar.tsx` | O formulário e o que vai em volta dele (avisos, campos, botão, "Primeira vez por aqui? Criar conta", rodapé). Sai de `Entrar.tsx` sem mudar a lógica. |
| `src/ui/entrada/BoasVindas.tsx` | A tela de boas-vindas do celular. |
| `src/ui/telas/Entrar.tsx` | Fica com a lógica da sessão (`useNoticia`, `useLogin`, estado dos campos), a escolha entre as vistas e `useTelaLarga()`. |

Quem decide computador ou celular é o `useTelaLarga()` (o mesmo `64rem` do `--breakpoint-lg`), e **só uma versão do carrossel entra na árvore**. Esconder
uma delas com CSS deixaria dois landmarks e dois conjuntos de controles no DOM, e os ids do formulário dobrariam.

Entram no `/catalogo`: `EstruturaComPainel`, `Carrossel` e `CarrosselDeslizante` (o teste do catálogo exige todo arquivo de `componentes/`), e as `MiniTelas`
numa seção de exemplos. O catálogo vem antes da tela, no plano.

## Computador (a partir de `lg`)

Duas colunas. À esquerda, na ordem de leitura e de Tab: marca, formulário, rodapé de privacidade. À direita, o `aside` com o carrossel.

**Formulário:**

- `h1` "Mire mais alto na sua carreira" (o de hoje, mantido por decisão da Amanda em 08/12) e a frase "Você escolhe o alvo. A Artemis te ajuda a acertar." abaixo dele, igual no computador e no celular (`TituloDeSecao`). Ela substitui "Entre para conversar com a Artemis." e qualquer outra versão.
- `AvisoAnunciado` (notícia e envio em andamento), `SessaoNaoConfirmada`, `Campo` "E-mail", `CampoDeSenha` "Senha", `Aviso` de erro, `Botao` "Entrar", como hoje.
- Logo abaixo do botão "Entrar", sem separador, uma linha de texto: "Primeira vez por aqui?" e o `LinkDeTexto` "Criar conta" para `CAMINHO_DE_CRIAR_CONTA`, como hoje, com o texto trocado de "Ainda não tem conta?". Sem botão de contorno. O botão principal "Criar conta" existe só nas boas-vindas do celular.
- Rodapé: "Ao entrar, você segue o " + `LinkDeTexto` "Aviso de Privacidade" (`CAMINHO_DA_PRIVACIDADE`) + ".".
- O `Cartao` sai: no quadro 21 o formulário fica direto sobre o fundo creme.

**Carrossel** (`section aria-roledescription="carrossel"`, nomeada pelo sobretítulo visível "O que você encontra na Artemis", no topo do painel; `aria-labelledby`, para o leitor não ouvir o mesmo texto duas vezes):

- Só o destaque atual está na árvore, num `div role="group" aria-roledescription="destaque" aria-label="N de 4: título"`, dentro de uma região
  `aria-live="polite"`. Um destaque novo entra com `key` diferente, o que remonta o grupo e dispara a animação.
- Setas "Destaque anterior" e "Próximo destaque", 48 px, dando a volta (4 → 1 e 1 → 4). Pontos: `button` de 44 px com `aria-current="true"` no atual
  (`"false"` nos outros não é necessário: o atributo some) e rótulo "Mostrar destaque N: título". Contador visível "N de 4".
- Os controles ficam **fora** da região viva e do grupo que é remontado, então o foco nunca sai do botão clicado.
- Entrada: `animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both]` sob `motion-safe:`; com movimento reduzido nada anima (a regra global
  de `estilo.css` já zera, e `motion-safe:` garante que nem comece).
- Sem `setInterval`, sem botão de pausa.
- O painel usa `marca` como fundo e `texto-sobre-acao` como texto. O contorno de foco dentro dele é `texto-sobre-acao` (o `--color-foco` é `marca`, igual
  ao fundo: invisível); isso é uma regra do `aside`, não um token novo.

## Celular (abaixo de `lg`)

Três vistas, só na memória da tela (`useState`, nada em storage, URL ou histórico):

- **boas-vindas** (inicial), de cima para baixo: a marca; um bloco com o `h1` "Mire mais alto na sua carreira" (visível), a frase "Você escolhe o alvo. A Artemis te ajuda a acertar." e o `CarrosselDeslizante`; no rodapé, `BotaoLink` primário "Criar conta" e `Botao` `contorno` "Já tenho conta".
  O bloco (título, frase e carrossel) fica centralizado na altura livre entre a marca e os botões, a cerca de 40 px da marca, com 28 px entre a frase e o carrossel. Os cartões do carrossel são escuros (fundo `marca`, como o painel do computador), quase quadrados (cerca de 330 × 340 px, `min-h` de 340 px) em vez de ocuparem a altura livre, e o seguinte aparece um pouco à direita para mostrar que dá para deslizar. Os pontos e o contador ficam abaixo dos cartões, sobre o fundo claro.
- **formulário** (quadro 22 com o tweak "tela" em entrar; ajuste aprovado em 09/12), de cima para baixo:
  - **Barra no topo**, no lugar da pílula "Voltar": à esquerda, a seta de voltar só com ícone (`BotaoDeIcone`, variante `barra`: área de toque de
    48 px, `aria-label="Voltar"`, sem texto, sem borda e sem fundo; no hover, fundo `fundo-alternativo`); no centro da mesma linha, a `Marca`
    no tamanho `pequena` (um pouco menor que a `media` das boas-vindas). A seta é o primeiro item na ordem do Tab e volta às boas-vindas, como antes.
  - **Conteúdo**, nesta ordem: o `h1` "Mire mais alto na sua carreira", a frase "Você escolhe o alvo. A Artemis te ajuda a acertar.", os avisos
    (notícia, envio em andamento, `SessaoNaoConfirmada`), "E-mail", "Senha" (`CampoDeSenha`, com "Mostrar senha"), o aviso de erro se houver, o botão
    "Entrar" e "Primeira vez por aqui? Criar conta" (`LinkDeTexto`). É o mesmo `FormularioDeEntrar`, sem o rodapé.
  - **Rodapé**: "Ao entrar, você segue o Aviso de Privacidade." preso embaixo da tela (o conteúdo ocupa a altura livre e o rodapé fica no pé),
    longe do formulário, em 14 px e na cor `texto-suave`.
  - O ícone novo `voltar` (seta para a esquerda) entra no `Icone`; a variante `barra` do `BotaoDeIcone` e o ícone entram no `/catalogo` e no
    `docs/design-system.md`.
- A vista inicial é a de boas-vindas, **exceto** quando há notícia, erro, envio em andamento ou dúvida da sessão: aí abre direto o formulário.

Regras da troca:

1. "Já tenho conta" mostra o formulário e leva o foco ao `h1` (o `TituloDeSecao` nível 1 já aceita `tabIndex={-1}`).
2. "Voltar" mostra as boas-vindas e leva o foco a "Já tenho conta", o botão que abriu o formulário.
3. A vista é **travada** quando uma condição de abrir direto aparece: se ela estava nas boas-vindas e vem um erro, passa ao formulário e fica. Sem isso, o
   erro some no começo do próximo envio (`setErro(undefined)`) e a tela voltaria às boas-vindas no meio do login. Implementação: estado `vista`
   (`'inicial' | 'formulario' | 'boasVindas'`) e, durante a renderização, `if (vista === 'inicial' && precisaDoFormulario) setVista('formulario')`.
4. Quem aperta "Voltar" escolheu sair do formulário: a notícia (se houver) não a puxa de novo até ela tocar em "Já tenho conta".

**Carrossel deslizante** (`section aria-roledescription="carrossel" aria-label="O que você encontra na Artemis"`):

- `ul tabIndex={0} aria-label="Destaques. Deslize para o lado para ver os outros."` com `overflow-x-auto`, `snap-x snap-mandatory`, sem barra visível. O
  `tabIndex=0` o torna rolável pelas setas do teclado (e satisfaz a regra `scrollable-region-focusable` do axe).
- Cada `li` tem dentro um `div role="group" aria-roledescription="destaque" aria-label="N de 4: título"`. O `role="group"` **não** vai no próprio `li`:
  o axe reprova `ul` com filho direto que não seja `listitem`.
- Pontos `aria-hidden` (só indicam) e contador "N de 4" calculados no `onScroll` por `Math.round(scrollLeft / larguraDoItem)`, limitado a 0 a 3. O contador
  **não** é região viva: anunciar a cada rolagem seria ruído. O leitor de tela já tem "N de 4" no rótulo de cada grupo.
- Sem movimento: `scroll-behavior: auto` já vem da regra global de movimento reduzido.

## Os quatro destaques

Textos do computador (os do celular, entre parênteses quando mudam):

| # | Seção | Título | Texto |
|---|---|---|---|
| 1 | Salários & Mercado | Saiba quanto o mercado paga | Sua faixa salarial por cargo e estado, com dados oficiais da RAIS. (curto: "Sua faixa por cargo e estado, com dados oficiais da RAIS.") |
| 2 | Oráculo de Carreira | Respostas que mostram a fonte | Pergunte sobre carreira, direitos e negociação. Cada resposta diz de onde veio. (curto: "Carreira, direitos e negociação, sempre dizendo de onde veio.") |
| 3 | Rede Artemis | Mulheres de STEM trocando o que funciona | Conte o que deu certo, pergunte o que ainda não sabe e ajude outra mulher a avançar. (curto: "Conte, pergunte e ajude outra mulher a avançar.") |
| 4 | Seus dados | Você decide o que fica | A Artemis guarda só o que você confere, e você apaga quando quiser. (curto: "A Artemis guarda só o que você confere.") |

Garantias do destaque 4, iguais no computador e no celular: "Você confere o currículo antes de guardar", "Dados sensíveis só com seu consentimento" e "Apague sua conta e tudo vai junto". (Aprovado: "Dados sensíveis" no lugar de "Cor, raça e gênero".)

**Mini telas**: HTML e tokens, sem imagem, `aria-hidden="true"`, cada uma com a etiqueta visível "Exemplo" (os valores não são dados reais: R$ 4.800, a faixa
de R$ 3.900 a R$ 6.200, o post da Ana). A etiqueta fica dentro do `aria-hidden`, mas o rótulo do grupo e o texto do destaque são o que o leitor de tela lê, e
nenhum deles repete número. A faixa salarial usa os tokens `faixa-meio` e `faixa-fim` que o Salários & Mercado já tem. Os textos das mini telas são os
do quadro 21 no computador e os do quadro 22 no celular (versões mais curtas).

**Medidas dos quadros** (ajuste de 09/12, depois de comparar a tela com o canvas): as mini telas são cartões creme (`fundo`) sobre o painel `marca`,
levemente girados e sem borda, com a sombra `shadow-painel` no computador; a etiqueta "Exemplo" fica no canto superior direito do destaque, na linha da
seção, para não somar altura ao cartão. A seção do destaque é texto normal (sem caixa alta); só o sobretítulo do painel é caixa alta. No computador, a marca
fica no topo da coluna da esquerda, o formulário centrado em até 400 px e o Aviso de Privacidade no pé (`rodape` da `EstruturaComPainel`), com o título em
44 px e o do destaque em 48 px; a mini tela fica centrada no espaço abaixo do texto e os controles, no pé do painel. Nas boas-vindas do celular, a marca
(`media`) fica à esquerda, o título tem 34 px e o trilho vai de borda a borda: a 390 × 844 tudo cabe sem rolar.

## Cores e contraste

Só tokens de `estilo.css`; nenhum token novo previsto. Pares novos (texto sobre fundo) a conferir em `contraste.test.ts`:

- `texto-sobre-acao` sobre `marca`: já está.
- Texto do painel e das mini telas sobre `marca` com opacidade (o canvas usa `rgba(245,242,233,0.45)` nos pontos): evitar transparência em **texto**; para
  texto secundário no painel, usar `destaque` (`#e9cfd9`) sobre `marca` — **par novo**, entra no teste. Ponto inativo é elemento gráfico (3:1), não texto.
- `texto` e `texto-suave` sobre `superficie` e `superficie-suave` dentro das mini telas: já estão.
- `acao` sobre `superficie` (mini tela do Oráculo, valores): já está.

Se o painel pedir algo que a paleta não cobre, a spec volta para cá antes do código.

## Testes (TDD: ver falhar antes do código)

Vitest e Testing Library, com `definirLargura` de `src/testes/largura.ts`:

- **Carrossel**: começa no destaque 1; "Próximo destaque" no 4 volta ao 1; "Destaque anterior" no 1 vai ao 4; ponto marca `aria-current`; contador; o foco
  continua no botão clicado; a região viva muda de texto; sem `setInterval` (fake timers avançados não trocam nada); grupo com `aria-roledescription`
  e rótulo "N de 4: título".
- **CarrosselDeslizante**: o `ul` é focável e tem o rótulo; `fireEvent.scroll` com `scrollLeft` simulado muda o contador; pontos `aria-hidden`.
- **Entrar no computador** (1280): `h1` "Mire mais alto na sua carreira", ordem do DOM (formulário antes do `aside`), link "Criar conta" com `href` certo e o texto "Primeira vez por aqui?", link do
  Aviso de Privacidade, só um carrossel; axe passa.
- **Formulário no celular** (ajuste de 09/12): a seta "Voltar" é um botão só de ícone (nome acessível "Voltar", sem texto visível) e o primeiro item do
  Tab; a marca está na mesma linha da seta; a ordem do DOM é título, frase, e-mail, senha, botão "Entrar" e "Criar conta"; o Aviso de Privacidade fica
  depois do formulário, fora dele, com `text-sm` e `text-texto-suave`; o axe passa. Os testes procuram a seta pelo nome acessível "Voltar" (já é o caso
  em `Entrar.celular.test.tsx`; `e2e/telas.ts` não a procura).
- **Entrar no celular** (390): boas-vindas primeiro; "Já tenho conta" mostra o formulário e foca o `h1`; "Voltar" volta e foca o botão; abre direto o formulário
  com notícia (cada uma das três), erro, envio em andamento e dúvida da sessão; a vista não volta sozinha às boas-vindas quando o erro some; axe nas duas vistas.
- **Os de hoje**: os que falam de sessão, erro, foco do aviso, envio único e `SessaoNaoConfirmada` seguem **sem mudar**. Mudam só a frase abaixo do título e o texto antes do link "Criar conta" (agora "Primeira vez por aqui?"), e os testes de Entrar
  passam a fixar a largura (computador) onde procuram o formulário; os de Criar conta, que levam ao Entrar, não podem quebrar.
- **Catálogo e contraste**: o teste do catálogo e `contraste.test.ts` cobrem o que for novo.

**e2e (`e2e/telas.ts`)**: o projeto `celular` abre Entrar nas boas-vindas, que têm o mesmo `h1` visível, então a linha **Entrar** (com o título de hoje) já cobre o computador e as boas-vindas. Falta o formulário no celular. Proposta: `Tela` ganha
`estados?: { nome; projetos?: ('celular'|'desktop'|…); preparar?(page); titulo }[]`, e a fixture `abrir` aceita um estado. Linha nova: **Entrar (formulário no celular)**, só nos projetos de celular, que toca em "Já tenho conta" antes de checar o `h1`. `testes/telas-e2e.test.ts` continua exigindo uma linha por rota; ele precisa aceitar `estados`. O `a11y` roda axe, WCAG 2.2 (alvos de 24 px,
reflow) e Lighthouse nas duas vistas; "Pular para o conteúdo" segue na lista `SEM_PULAR` de `/entrar`.

## Docs

- Este repo: `docs/design-system.md` ganha `EstruturaComPainel`, `Carrossel`, `CarrosselDeslizante` e as regras de movimento do carrossel; `README.md` e
  `AGENTS.md` só se algum comando ou cuidado mudar (a princípio, não: ver "Cuidados" abaixo).
- `artemishub_docs`: PR atualizando `arquitetura/frontend.md` (a tela Entrar), com issue própria, citando e citado por este PR.
- ADR: não. Nenhuma decisão de arquitetura, stack ou processo muda.

## Cuidados que valem entrar no `AGENTS.md` do repo

- Entrar escolhe a vista pela largura em JS (`useTelaLarga`), por isso o teste precisa chamar `definirLargura`.
- A vista do celular é só memória da tela, e trava no formulário quando aparece notícia, erro, envio ou dúvida.

## Decisões fechadas em 08/12

1. A fonte nas mini telas é só "RAIS", sem o ano, com "Exemplo" visível em cada uma.
2. A garantia 2 é "Dados sensíveis só com seu consentimento" nos dois tamanhos.
3. Cores e pares novos só pelo design system (tokens de `estilo.css`, par novo em `contraste.test.ts`).
4. Issue #68 com `tipo: feature`, `semana-7`, `prioridade: média` e responsável Amanda.

## Criar conta no computador (aprovado em 09/12)

A proposta anotada aqui antes ("Criar conta cabe na `EstruturaComPainel` sem custo no computador") foi aprovada para este PR:

- **Computador** (a partir de `lg`): a mesma moldura de Entrar (quadro 21). À esquerda, a marca no topo e o formulário de Criar conta centrado em até
  400 px, direto sobre o fundo creme (sem `Cartao`), com o título "Criar conta" em 44 px; à direita, o mesmo `PainelDeDestaques` de Entrar. Sem rodapé:
  o Aviso de Privacidade já está no aceite do formulário.
- **Celular**: não muda (`EstruturaPublica` com o `Cartao`, sem painel nem boas-vindas). *Substituído pela seção "Criar conta: o padrão de Entrar" abaixo.*
- **Comportamento**: nada muda (rascunho em memória, aceite, recusa com foco no campo, falha com foco no aviso, envio único, `SessaoNaoConfirmada`, ida a
  Entrar com a conta criada). Como em Entrar, a moldura é escolhida pela largura em JS (`useTelaLarga`), a rota sai do layout `TelasPublicas` (senão
  haveria dois `main`) e o foco volta ao mesmo controle quando a largura cruza o `lg` (`useFocoNaTrocaDeMoldura`).
- **Testes**: no computador (1280), `main` com a marca no topo e o título em 44 px, formulário antes do `aside`, um carrossel só, sem `Cartao`, axe; no
  celular (375, a largura padrão), sem `aside` e com o `Cartao`; o que já existe em `CriarConta.test.tsx` continua sem mudar. O e2e já cobre `/criar-conta`
  nos dois projetos.

## Criar conta: o padrão de Entrar (aprovado em 09/12)

Referência: quadros 23 (computador) e 24 (celular) do canvas "Artemis: telas mínimas"; no 24, o tweak `erroAceite` mostra o erro do aceite.
Só frontend: o backend e o contrato não mudam.

- **Computador** (a partir de `lg`): continua a `EstruturaComPainel` da seção anterior, com o mesmo `PainelDeDestaques` de Entrar, sem diferença
  nenhuma no painel. Mudam o conteúdo do formulário, o aceite e o botão (abaixo).
- **Celular** (abaixo de `lg`): sem painel, sem `EstruturaPublica` e sem `Cartao`; o formulário fica direto no `fundo`, na mesma moldura do formulário de
  Entrar no celular (`main` com `px-5`, topo e pé com a área segura, `gap-6`). No topo, a mesma barra: à esquerda, a seta de voltar só com ícone
  (48 px, `aria-label="Voltar"`, sem borda nem fundo, `fundo-alternativo` no hover), que **leva a Entrar** (`CAMINHO_DE_ENTRAR`, que abre nas
  boas-vindas); no centro, a `Marca` `pequena`. Como aqui a seta troca de rota, ela é um **link**, não um botão: componente novo `LinkDeIcone`
  (mesmo visual da variante `barra` do `BotaoDeIcone`, que passa a partilhar as classes), no `/catalogo` e no `design-system.md`.
- **Conteúdo, nesta ordem** (igual nos dois tamanhos): `h1` "Criar conta" (38 px no celular, 44 px no computador, `leading-[1.05]`); a frase "Seu
  primeiro passo para mirar mais alto." (a `descricao` do `TituloDeSecao`, como em Entrar); "Como você quer ser chamada?" com a dica "Só o primeiro nome
  ou um apelido."; E-mail; Senha (`CampoDeSenha`) com a dica "De 8 a 128 caracteres."; o aceite; o botão "Criar conta"; "Já tem conta? Entrar"
  (`LinkDeTexto`, para `CAMINHO_DE_ENTRAR`, como hoje). Os avisos de hoje (`AvisoAnunciado` do envio pendente, `SessaoNaoConfirmada`, a falha em `Aviso`
  acima do botão) ficam onde estão.
- **Aceite** (`CaixaDeAceite`): a caixa e "Li e concordo com o Aviso de Privacidade" numa linha só. A caixa (24 px, para cumprir o alvo mínimo do
  WCAG 2.2; o quadro tem 22) fica fora do texto, a 12 px dele; o texto (15 px) e o link ficam no mesmo bloco de texto, para o link quebrar junto com as
  palavras, e não sozinho, quando faltar espaço. O link continua fora do `label`, para abrir sem marcar a caixa; o nome acessível da caixa continua
  "Li e concordo com o Aviso de Privacidade". A `CaixaDeAceite` ganha `name` e `erro`: com erro, a mensagem aparece embaixo da caixa, alinhada ao texto,
  em `text-acao` e negrito, com `role="alert"`, e a caixa recebe `aria-invalid` e `aria-describedby` apontando para ela. Em 390 px, tudo numa linha.
- **Botão sempre habilitado**: "Criar conta" não fica mais desabilitado sem o aceite. O aceite entra na conferência do `useCadastro` como mais um campo
  (`aceito`, depois da senha): enviar sem marcar não manda nada ao backend e mostra "Marque o aceite para criar sua conta." na caixa; o foco vai para o
  primeiro campo com erro, na ordem da tela, pelo mesmo caminho de hoje (`recusa`). Se só o aceite faltar, o foco vai para a caixa. Se nome, e-mail ou
  senha também estiverem errados, os erros aparecem juntos e o foco vai para o primeiro. Marcar a caixa limpa o erro, como digitar limpa o de um campo.
  Os erros de campo e do backend continuam como hoje.
- **Sem rodapé de privacidade**: Criar conta não mostra "Ao entrar, você segue o Aviso de Privacidade."; o aceite cumpre esse papel.
- **Sessão**: nada muda (cadastro com login automático, envio único, `SessaoNaoConfirmada`, avisos, rascunho em memória, ida a Entrar com a conta
  criada, foco mantido quando a largura cruza o `lg`).
- **Testes** (ver falhar antes):
  - `CaixaDeAceite.test.tsx`: link fora do `label`; com `erro`, a mensagem com `role="alert"`, `aria-describedby` e `aria-invalid` na caixa; sem `erro`,
    nada disso.
  - `CriarConta.test.tsx`: o teste "criar conta exige o aceite" passa a esperar o botão habilitado; enviar sem o aceite mostra a mensagem, foca a caixa e
    não chama `criarConta`; marcar limpa o erro; com nome vazio e sem aceite, os dois erros e o foco no nome; a frase abaixo do título; a ordem do DOM;
    nenhum "Ao entrar, você segue"; no celular (375): sem `Cartao` e sem `aside`, a seta "Voltar" é um link para `/entrar`, sem texto visível, o primeiro
    focável, e a marca na mesma barra; título em 38 px no celular e 44 px no computador.
  - `LinkDeIcone`: nome pelo `rotulo`, `href`, `size-12`, sem borda, `hover:bg-fundo-alternativo`.
  - `e2e/telas.ts` não procura o botão desabilitado (só o título); o axe e o texto a 200% de `/criar-conta` seguem nos dois projetos.
