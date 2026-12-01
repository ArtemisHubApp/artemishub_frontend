# Design: currículo no chat do Oráculo

**Issue:** artemishub_frontend#17 (S2, risco R3). Desenho comum: `artemishub_backend/docs/superpowers/specs/2026-11-26-curriculo-design.md`; rotas em `docs/superpowers/plans/2026-11-26-curriculo.md` do backend (artemishub_backend#3).
**Data:** 01/12/2026. **Estado:** aprovado pela Amanda em 01/12, com as telas 6 a 11 do artifact [Artemis: telas mínimas](https://claude.ai/artifact/WziZHCMtrVnno3iBK41LoU) (link privado).

## Objetivo

A usuária pode, se quiser, enviar o currículo na própria conversa, conferir o texto lido e conversar sobre ele. **Enviar é opcional:** o chat funciona igual sem currículo, e o app nunca exige nem insiste.

## Fluxo

| Passo | Comportamento |
|---|---|
| Anexar | ícone de clipe na caixa de mensagem, ao lado de enviar ("Anexar currículo"). Abre um cartão com os limites, a finalidade e "Escolher arquivo" ou "Cancelar" |
| Escolher | `accept="application/pdf,image/jpeg,image/png"`, sem DOCX; até 10 MB, conferido antes de enviar. PDF até 5 páginas, conferido pelo servidor |
| Ler | `POST /api/v1/curriculo/leitura`, multipart, campo `arquivo`. Progresso dentro da conversa, "Lendo seu currículo. Pode levar até um minuto e meio.", com Cancelar. Prazo de pelo menos 90 s |
| Conferir | painel (tela cheia no celular) com o texto editável. Nome e endereço marcados para retirar por padrão; e-mail, telefone, CPF e CEP listados como sempre retirados. "Guardar currículo" ou "Descartar" |
| Guardar | `PUT /api/v1/curriculo {texto, origem, modelo, retirar}` |
| Depois | a conversa passa a ser sobre o currículo (conversa do tipo `curriculo`; se ela estava em outra, abre uma nova): "Currículo guardado. O que você quer saber sobre ele?" |
| Minha conta | bloco "Meu currículo": data, texto, "Trocar currículo" (mesma escolha e conferência; o novo substitui) e "Apagar currículo" (com confirmação) |

Finalidade mostrada antes de escolher: "Guardamos só o texto que você conferir, sem e-mail, telefone, CPF e CEP; o arquivo é descartado na hora. Esse texto vai ao Google Gemini e ao Langfuse quando você conversa sobre o currículo." O texto final depende do ADR de LGPD.

## Erros

| Resposta | O que ela vê |
|---|---|
| 413 | arquivo grande demais; escolher outro |
| 415 | tipo não aceito ou arquivo ilegível; escolher outro |
| 503 | leitor ocupado ou fora do ar; "Tentar de novo" com o mesmo arquivo |
| 422 no PUT | texto inválido; o que ela corrigiu fica no campo |
| 401 | fluxo de sessão encerrada; arquivo e texto descartados |

## Privacidade e segurança

- Arquivo e texto lido ficam só na memória: nada em storage, URL, log ou console. Sair da tela, cancelar, descartar ou encerrar a sessão apaga tudo.
- Nada é guardado nem enviado à Artemis antes de ela confirmar.
- Texto lido é texto puro; nunca HTML.
- Antes de gravar ou apagar, conferir a conta aberta (várias abas), como no restante do app.
- Cancelar durante a leitura aborta o pedido; resposta atrasada é ignorada.

## Dependências

As rotas **não existem** no backend. Os testes usam respostas simuladas. O clipe e o bloco "Meu currículo" só aparecem no app quando o backend tiver as rotas, para não haver botão que sempre falha.

## Fora do escopo

DOCX, várias fotos, objetivo profissional e confirmação de competências (fatia seguinte), gerar currículo novo.

## Como é testado

Vitest e Testing Library para cada linha das tabelas, axe, e QA no navegador de 320 a 1440 px quando as rotas existirem. Dados de teste inventados, sem currículo real.
