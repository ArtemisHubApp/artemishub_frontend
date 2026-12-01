# Design: currículo no chat do Oráculo

**Issue:** artemishub_frontend#17 (S2, risco R3). Desenho comum: `artemishub_backend/docs/superpowers/specs/2026-11-26-curriculo-design.md`; rotas no README do backend, seção "Currículo".
**Data:** 01/12/2026. **Estado:** aprovado pela Amanda em 01/12, com as telas 6 a 11 do artifact [Artemis: telas mínimas](https://claude.ai/artifact/WziZHCMtrVnno3iBK41LoU) (link privado). Revisto no mesmo dia contra o backend em `staging` (backend#37): não existe conversa do tipo currículo; cada conversa tem `usa_curriculo`.

## Objetivo

A usuária pode, se quiser, enviar o currículo na própria conversa, conferir o texto lido e guardá-lo. **Enviar é opcional:** o chat funciona igual sem currículo, e o app nunca exige nem insiste.

Os agentes analisam o currículo (artemishub_agents#87) quando a pergunta é sobre ele. Depois de guardar, o chat diz "Currículo guardado e ligado a esta conversa. O que você quer saber sobre ele?". A análise vem em Markdown (título em negrito e itens `- **nome**: "trecho"`, às vezes com "(inferência)"), lido pelo leitor que o chat já usa, e pode levar vários segundos: vale o aviso de espera atual.

Se a última mensagem é exatamente "Não consigo analisar o seu currículo agora. Tente de novo daqui a pouco." (`MSG_INDISPONIVEL` dos agentes) e não há pergunta em andamento, o chat oferece "Tentar de novo", que reenvia a mesma pergunta pelo fluxo normal de envio, sem mexer no que está no campo. Se o texto mudar nos agents, o botão deixa de aparecer.

## Fluxo

| Passo | Comportamento |
|---|---|
| Anexar | ícone de clipe na caixa de mensagem ("Anexar currículo"). Abre um cartão com os limites, a finalidade e "Escolher arquivo" ou "Cancelar" |
| Escolher | `accept="application/pdf,image/jpeg,image/png"`, sem DOCX; até 10 MB, conferido antes de enviar. PDF até 5 páginas, conferido pelo servidor |
| Ler | `POST /api/v1/curriculo/leitura`, multipart, campo `arquivo`. Progresso dentro da conversa, com Cancelar. Prazo de 120 s (o leitor tem 90 s); os outros pedidos mantêm os seus |
| Conferir | painel (tela cheia no celular) com o texto editável. Nome e endereço marcados para retirar; e-mail, telefone, CPF e CEP listados como retirados quando reconhecidos. "Guardar currículo" ou "Descartar" |
| Guardar | `PUT /api/v1/curriculo {texto, origem, modelo, retirar}` |
| Ligar | `PATCH /api/v1/conversas/{id} {"usa_curriculo": true}` na **conversa atual**. Na conversa nova, ela é criada antes (já nasce ligada, e então não há `PATCH`). 409: não há currículo guardado |
| Minha conta | bloco "Meu currículo": data, texto, "Trocar currículo" (mesma escolha e conferência; o novo substitui) e "Apagar currículo" (com confirmação). `GET` com 404 quer dizer que não há |

`retirar` leva os trechos de nome e endereço marcados e todos os de e-mail, telefone, CPF e CEP que a leitura marcou. O backend aceita 20; o que passar disso é trocado por `[retirado]` no app antes de enviar. Como a retirada é por trecho exato, a tela avisa, sem impedir de guardar, quando um trecho marcado ou de e-mail, telefone, CPF ou CEP não está mais no texto editado: ela precisa apagar à mão o dado que mudou.

## Conversas com o currículo ligado

Conversa criada quando há currículo guardado **nasce com `usa_curriculo: true`** (`RepositorioConversasSql.criar`), e então o texto vai com cada pergunta (`RepositorioPerguntasSql.iniciar_pergunta`). Por isso:

- Com `usa_curriculo` ligado, um aviso discreto fica junto do campo de pergunta, com "Desligar" (`PATCH false`).
- Na conversa nova ainda não criada, o app pergunta ao `GET /v1/curriculo` se há currículo e avisa antes do primeiro envio, com "Desligar".
- Se ela desligou, a pergunta só sai depois de o `PATCH false` ser confirmado (na conversa nova: criar, desligar, perguntar). Sem confirmação, a pergunta não é enviada e o texto fica no campo.
- Se a conversa nascer ligada sem o aviso ter aparecido (consulta falhou, currículo guardado em outra aba), a pergunta é segurada uma vez, com o aviso.
- Antes de perguntar numa conversa que a tela mostra desligada, o app confere `GET /v1/curriculo` (um pedido, 404 para quem não tem) e, havendo currículo, relê a conversa: se outra aba ou aparelho a ligou, a pergunta é segurada uma vez. Sem conseguir conferir, não é enviada.
- `PATCH true` sem desfecho (tudo menos 404 e 409) deixa a conversa "possivelmente ligada", com "Desligar"; a pergunta só sai depois de reler a conversa. Enquanto liga, o envio fica bloqueado.
- Esc ou "voltar" na conferência não descartam: o painel pede confirmação. A navegação pelo histórico do navegador (sair da tela) descarta.
- Conversas antigas podem estar desligadas; só o envio pelo clipe as liga. Apagar o currículo desliga todas.

Finalidade mostrada antes de escolher: "Guardamos só o texto que você conferir; e-mail, telefone, CPF e CEP são retirados quando reconhecidos, e o arquivo é descartado na hora. O currículo vem ligado nas conversas novas, e o texto pode ir ao Google Gemini e ao Langfuse a cada pergunta, até você desligar na conversa ou apagar o currículo." O texto final depende do ADR de LGPD.

## Erros

| Resposta | O que ela vê |
|---|---|
| 413 | arquivo grande demais; escolher outro |
| 415 ou 422 na leitura | arquivo não aceito ou ilegível; escolher outro |
| 503 ou sem resposta na leitura | "Tentar de novo" com o mesmo arquivo |
| 422 no PUT | texto inválido; o que ela corrigiu fica no campo |
| Sem resposta no PUT | não afirma se guardou; o texto fica no campo |
| Falha ao ligar | diz que o currículo foi guardado e oferece "Tentar ligar de novo", sem guardar outra vez |
| 401 | fluxo de sessão encerrada; arquivo e texto descartados |

## Privacidade e segurança

- Arquivo e texto lido ficam só na memória: nada em storage, URL, log ou console. Sair da tela, trocar de conversa, cancelar, descartar, sair da conta, sessão vencida ou conta trocada apagam tudo. O arquivo é enviado sem o nome original.
- Nada é guardado nem enviado à Artemis antes de ela confirmar.
- Texto lido é texto puro; nunca HTML.
- Antes de ler, gravar, ligar, desligar ou apagar, conferir a conta aberta (várias abas). Se a conta mudar depois de um pedido que grava, o aviso não afirma que nada foi gravado.
- Cancelar durante a leitura aborta o pedido; resposta atrasada é ignorada.

## Risco residual

Entre conferir a conta (`GET /v1/conta`) e o pedido que grava (`PUT`, `PATCH`, `DELETE`, pergunta) há uma janela em que outra aba pode trocar o cookie, e a gravação cai na outra conta; o mesmo vale entre reler a conversa e perguntar, se outra aba ou aparelho ligar o currículo nesse intervalo. O app reduz a janela, mas só o backend a fecha (por exemplo, recebendo no pedido a conta ou o estado esperado).

## Fora do escopo

DOCX, várias fotos, religar o currículo numa conversa sem enviar de novo, objetivo profissional e confirmação de competências, gerar currículo novo.

## Como é testado

Vitest e Testing Library com respostas simuladas para cada linha das tabelas, axe, teste do proxy com multipart e, quando houver backend e leitor de pé, QA no navegador de 320 a 1440 px. Dados de teste inventados, sem currículo real.
