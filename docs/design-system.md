# Design system Artemis

Tokens em `src/ui/estilo.css`, componentes em `src/ui/componentes` e o catálogo em `/catalogo` (só com `npm run dev`).
Visual do protótipo aprovado, com a paleta e o logo do site.

## Tokens

O Tailwind 4 gera as classes a partir do `@theme`. O prefixo do token é o do Tailwind (`--color-`, `--font-`,
`--radius-`, `--shadow-`) e o resto é o nome pelo uso: `--color-acao` vira `bg-acao`, `text-acao` e `border-acao`.
As cores padrão do Tailwind foram removidas, então só existem as do Artemis.

| Token | Uso | Valor |
|---|---|---|
| `fundo` | fundo da página (creme) | `#f5f2e9` |
| `fundo-alternativo` | campo desabilitado, faixas (creme escuro) | `#ece6d6` |
| `superficie` | cartões, menu, campos | `#ffffff` |
| `superficie-suave` | cartão suave, aviso de informação | `#f2e2e8` |
| `destaque` | item selecionado (rosado) | `#e9cfd9` |
| `texto` | texto principal (tinta) | `#2a1020` |
| `texto-suave` | texto secundário | `#5a4650` |
| `marca` | nomes do menu, rótulos (ameixa) | `#53063a` |
| `marca-escura` | reserva para fundos escuros | `#25031a` |
| `acao` | botão principal, aba ativa, títulos, erro (vermelho) | `#a60c0b` |
| `texto-sobre-acao` | texto sobre `acao` ou `marca` | `#f5f2e9` |
| `detalhe` | coral, só decoração, nunca texto | `#ff6b5e` |
| `borda`, `borda-acao`, `borda-campo` | bordas | ameixa a 10%, vermelho a 35%, `#8a6a78` |
| `foco` | contorno de foco (`:focus-visible`) | `#53063a` |

Fontes: `font-texto` (DM Sans 400, 500 e 700) e `font-titulo` (DM Serif Display), servidas pelo app.
Raios: `rounded-campo` (16 px), `rounded-cartao` (24 px) e `rounded-pilula`. Sombras: `shadow-cartao` e `shadow-flutuante`.
Espaços: a escala padrão do Tailwind (múltiplos de 4 px). Quebra: `lg` = 1024 px, menu lateral daí para cima.

Contraste: `src/ui/contraste.test.ts` confere 4,5:1 em todos os pares de texto e fundo usados. Par novo entra lá.

## Componentes

| Componente | Variantes e estados |
|---|---|
| `Botao` e `BotaoLink` | `primario`, `contorno`, `suave`; desabilitado e `carregando`. `BotaoLink` navega |
| `Campo` | rótulo visível, `dica`, `erro` (ligado por `aria-describedby`), desabilitado; fonte de 16 px |
| `Cartao` | `superficie` e `suave` |
| `Aviso` | `erro` (`role="alert"`) e `informacao` (`role="status"`) |
| `TituloDeSecao` | `h1` com `sobretitulo` e `descricao` opcionais |
| `Icone` | ícones de traço decorativos, pelo nome |
| `Marca` | logo `grande` e `pequena` |
| `MenuLateral` | menu de 1024 px para cima, nomes completos, "em breve" |
| `NavegacaoInferior` | celular e tablet, nomes curtos, flutuante sobre a área segura |
| `Estrutura` | link para pular ao conteúdo, cabeçalho, menu e `main`; nunca os dois menus |

Todos têm foco visível, alvos de 44 px ou mais e respeitam `prefers-reduced-motion`.

## Como criar um componente

1. Confira se uma variante de um componente existente resolve. Variante em vez de cópia.
2. Escreva o teste ao lado (`src/ui/componentes/Nome.test.tsx`) e veja falhar.
3. Crie `src/ui/componentes/Nome.tsx`: tudo por props, só tokens, nome acessível, estados (normal, foco, desabilitado,
   carregando, erro) quando couberem. Arquivo com mais de umas 150 linhas é dividido.
4. Ponha um exemplo em `src/ui/catalogo/exemplosBasicos.tsx` ou `exemplosDeNavegacao.tsx`, com `nome` igual ao do
   arquivo. O teste do catálogo falha se faltar.
5. Cor nova? Token novo em `estilo.css`, linha na tabela acima e, se for de texto, par novo em `contraste.test.ts`.
