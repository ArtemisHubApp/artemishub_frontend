# Teclado aberto no celular: campo à vista, sem a navegação no meio

Issue: [frontend#64](https://github.com/ArtemisHubApp/artemishub_frontend/issues/64). Tamanho S2 (mexe na moldura de
todas as telas logadas e no chat; só se valida em aparelho real), risco R1 (interface, reversível, sem dado pessoal).

## Intenção

No Oráculo, no iPhone (Safari), ao tocar em "Mensagem para a Artemis" o teclado abre e a navegação inferior flutua no meio
da conversa, enquanto o campo de pergunta fica atrás do teclado: ela não vê o que digita. A correção precisa valer no
iPhone e no Android (pedido da Amanda, 09/12/2026).

## Causa

A navegação inferior é `fixed` no fundo e o campo é `sticky` com `bottom` igual à altura da navegação (`rodape-do-chat`).
Os dois se posicionam pela janela de layout. O Safari do iOS e o Chrome do Android (desde a versão 108) não encolhem a
janela de layout quando o teclado abre: só a janela visual (`window.visualViewport`) encolhe. O fundo da janela de layout
fica atrás do teclado, e com ele o campo; a navegação aparece onde o navegador rolou a página.

## Objetivos

- Com o teclado aberto, a navegação inferior some e o campo de pergunta fica logo acima do teclado.
- Ao fechar o teclado, tudo volta ao lugar.
- Vale para iPhone (Safari) e Android (Chrome; e Firefox, que encolhe a janela de layout).
- Desktop e tela larga (menu lateral) não mudam.

## Fora do escopo e anti-objetivos

- Redesenhar o chat.
- Esconder a navegação por zoom de pinça, por teclado físico (iPad) ou por a barra de endereço encolher: seria um falso
  "teclado aberto".

## Abordagens

1. **Medir a janela visual (escolhida).** Um hook escuta `visualViewport` (`resize` e `scroll`) e o foco. O teclado conta
   como aberto quando um campo editável está focado, o zoom é 1 e a altura visual caiu mais de 150 px em relação à maior
   altura vista naquela largura. A referência é a maior altura (e não `innerHeight`) para valer também nos navegadores que
   encolhem a janela de layout. Funciona igual no iPhone e no Android.
2. **Só CSS pelo foco** (`:has(textarea:focus)` esconde a navegação). Foco não é teclado (iPad com teclado físico), e o
   campo continuaria atrás do teclado. Resolve metade.
3. **`interactive-widget=resizes-content` no meta viewport.** O Safari ignora; só o Chrome do Android usa. Não resolve o
   iPhone, e misturar os dois comportamentos complica a medição.

## Desenho

- `src/ui/navegacao/teclado.ts` (puro): `medirTeclado(medida, referencia)` devolve `{ aberto, sobreposicao, referencia }`.
  `sobreposicao` é quanto do fundo da janela de layout o teclado cobre:
  `max(0, alturaDaJanela - (topoVisual + alturaVisual))`.
- `src/ui/navegacao/useTeclado.ts`: liga a medição aos eventos e devolve `{ aberto, sobreposicao }`. Sem
  `visualViewport` (navegador antigo, jsdom), fica sempre fechado.
- `Estrutura`: com o teclado aberto e sem tela larga, não mostra a `NavegacaoInferior` e define a variável CSS
  `--fundo-do-chat` com a sobreposição em px.
- `rodape-do-chat` (`estilo.css`): `bottom: var(--fundo-do-chat, <valor de hoje>)`.

## Como se verifica

- Vitest: `medirTeclado` (limiar, zoom, foco, troca de largura, sobreposição) e a `Estrutura` com uma `visualViewport`
  falsa (some a navegação e volta; variável aplicada).
- O WebKit do Playwright não abre teclado: a prova final é no iPhone e num Android reais, descrita no PR.

## Calls do agente

- Limiar de 150 px: barra de endereço muda menos que isso; teclado de celular tem mais de 200 px.
- A navegação some em todas as telas logadas com o teclado aberto (Rede, Minha conta), não só no Oráculo.

## Depois da revisão (PR #77)

- `medirTeclado(medida, antes)` recebe o estado anterior inteiro. Ao sair do campo, o teclado continua aberto até a janela
  visual voltar (ele ainda desce por uns 250 ms no iOS); sem isso, a navegação piscava atrás do teclado.
- Sem medida anterior ou com outra largura (girar o celular), a referência parte da janela de layout (`innerHeight`), não
  da altura visual: uma tela que abre ou gira com o teclado já aberto também o reconhece. No Firefox do Android, que
  encolhe a janela de layout, girar com o teclado aberto só é reconhecido depois de fechá-lo uma vez.
- Com o teclado aberto, o `main` troca a reserva da navegação por `pb-4` e a raiz ganha `data-teclado`, que zera o
  `scroll-padding-bottom` do `html`.
- Fica para o aparelho real: se o campo tremer ao rolar com o teclado aberto (a cada `scroll` da janela visual a variável
  passa pelo estado do React), agrupar com `requestAnimationFrame`.
