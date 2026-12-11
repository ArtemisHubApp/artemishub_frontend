# Rede Artemis atualiza sozinha (frontend#69)

S1, risco R1: mudança só no frontend, sem contrato novo; reversível.

## Problema

`useFeed` e `useComentarios` buscam uma vez (ao abrir, trocar de filtro ou de publicação). Publicação e comentário de
outra pessoa só aparecem depois de recarregar a página.

## Decisão

Polling leve, sem backend novo: a cada 30 s com a aba visível e ao voltar para a aba ou janela. Push em tempo real
(SSE, WebSocket, `LISTEN/NOTIFY`) fica de fora; se for preciso, vira ADR.

- **Gatilho** (`aplicacao/rede/useAtualizacaoPeriodica`): chama a atualização a cada `INTERVALO_MS` só com a aba visível, e
  em `visibilitychange` (voltando a visível) e `focus`. Nunca dois gatilhos em menos de 1 s.
- **Feed** (`useFeed.atualizar`): relê a primeira página do filtro atual, em silêncio.
  - Publicação que já está na tela recebe os totais novos (curtidas, comentários), exceto a que tem curtir ou salvar
    pendente (o clique dela vale até a resposta).
  - Publicação nova não entra na lista sozinha, para não empurrar a leitura: fica guardada e a tela mostra
    "Ver N novas publicações"; o botão as põe no topo.
  - Falha, resposta de outro filtro ou feed que não está pronto: descarta, sem trocar a lista por erro.
- **Comentários** (`useComentarios.atualizar`): relê a lista da publicação aberta e a troca só se mudou. Se ela comentou ou
  excluiu enquanto a leitura estava no ar, descarta a leitura (seria mais velha que a lista). O rascunho vive no campo e
  não é tocado. Falha: descarta.

## Critérios de aceite (testes antes do código)

1. Feed: a publicação de outra pessoa aparece como "Ver 1 nova publicação" no intervalo; o botão a põe no topo.
2. Feed: curtidas e comentários de outra pessoa mudam sozinhos; curtida pendente da usuária não é sobrescrita.
3. Feed: sem aba visível não há pedido; ao voltar a ficar visível, há um.
4. Feed: falha da atualização não mostra erro nem tira a lista.
5. Comentários: o de outra pessoa entra sozinho; o rascunho continua no campo.
6. Comentários: leitura que volta depois de ela comentar não apaga o comentário dela.

## Docs

README (seção da Rede, se houver) e `AGENTS.md` ganham uma linha com o comportamento. Se o site descrever a Rede, PR
no `artemishub_docs` citando este.
