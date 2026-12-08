# Design: onboarding "Vamos te conhecer"

**Issue:** artemishub_frontend#23 (S2, risco R3). Backend: artemishub_backend#42, primeira entrega da artemishub_backend#40, com desenho próprio em `artemishub_backend/docs/superpowers/specs/2026-12-03-perfil-e-dados-de-impacto-design.md` (fonte das rotas e dos códigos). ADR-016 no artemishub_docs#86. Retenção e texto final do consentimento: artemishub_docs#51.
**Data:** 03/12/2026. **Estado:** proposta visual aprovada pela Amanda em 03/12 (tela 12 do canvas [Artemis: telas mínimas](https://claude.ai/artifact/WziZHCMtrVnno3iBK41LoU), link privado); desenho aprovado pela Amanda em 03/12

## Por que

Depois de criar a conta, a usuária cai no Início e a Artemis não sabe nada dela. As recomendações do PDR (RF-06, RF-07, RF-10 a RF-12, RF-14, RF-15) dependem do momento dela: se estuda ou trabalha, formação, área em STEM, experiência, estado e o que ela quer agora. Sem isso, a recomendação vira uma média, ou o Oráculo pergunta tudo de novo a cada conversa (o que a backend#40 quer acabar).

O onboarding pergunta só o que muda a recomendação, explica por que pergunta, deixa pular tudo e deixa ver, corrigir e apagar depois. Uma tela extra, opcional e separada, ajuda a medir quem a plataforma alcança (faixa de idade, cor ou raça, identidade de gênero), sem que isso entre na IA.

## Objetivos

1. Fluxo de boas-vindas, 6 perguntas (uma por tela), tela extra opcional e resumo editável, no visual aprovado.
2. **Celular primeiro:** o mesmo código serve o navegador e o PWA instalado; tudo funciona a partir de 320 px, em pé e deitado, com fonte ampliada.
3. Pular qualquer pergunta, pular o fluxo inteiro, parar no meio e retomar depois, pelo Início.
4. Ver, alterar e apagar o perfil e os dados de impacto em Minha conta.
5. Aparecer sozinho uma vez só: no primeiro acesso de quem ainda não concluiu nem dispensou.

## Fora do escopo

- Enviar o perfil aos agents e o Oráculo usar o perfil (segunda entrega da backend#40).
- Salário (fica em Salários & Mercado, quando ela pedir uma comparação).
- O painel agregado dos dados de impacto.
- Revisão visual das outras telas com a skill da Awwwards (outra conversa).
- Ligar o cargo a um código CBO: o app manda o texto; a ligação fica com a #40.

## Anti-objetivos (falha mesmo funcionando)

- Uma pergunta que funcione como porteira ("você se identifica como mulher?") ou que bloqueie o uso do app.
- Cor ou raça, gênero ou idade irem para o perfil, para os agents, para o Langfuse, para logs, para a URL ou para o storage do navegador.
- Insistir: reabrir o onboarding sozinho depois de "Agora não" ou "Terminar depois".
- Uma resposta sair do aparelho sem ela ter tocado em "Continuar" naquela pergunta.
- Efeito que trave o celular ou ignore `prefers-reduced-motion`.
- "Cara de template": no visual, um só momento de destaque (a flecha que acerta o alvo), sem gradientes, brilhos ou cartões com sombra, borda e gradiente ao mesmo tempo.

## Abordagens consideradas

| Abordagem | Troca | Escolha |
|---|---|---|
| **A. Onboarding grava no perfil da backend#40** (`/v1/perfil`, esquema fechado, dono único) | um dado só, sem retrabalho; o backend precisa entregar antes | **escolhida pela Amanda** |
| B. Rota `/v1/onboarding` separada, migrada depois para o perfil | sai antes, mas o mesmo dado fica em dois lugares | descartada |
| C. Guardar no navegador | não segue para outro aparelho e fere a regra de dado pessoal só no Postgres | descartada |

Tela extra:

| Abordagem | Troca | Escolha |
|---|---|---|
| 1. Deixar para uma segunda fase, depois do ADR de LGPD | menor e sem dado sensível agora | descartada |
| **2. Entrar já**, com tabela própria, consentimento específico e ADR-016 no mesmo ciclo | maior, risco R3 com duas revisoras | **escolhida pela Amanda** |

## Fluxo

Rota nova `/boas-vindas`, só com sessão, em moldura própria (`EstruturaDoOnboarding`): marca, "Terminar depois" e o conteúdo, sem menu lateral nem navegação inferior, para o foco ficar no fluxo.

| Passo | Tela | Pergunta e opções (códigos no desenho do backend) |
|---|---|---|
| 0 | Boas-vindas | "Oi, {nome}." (com a inicial de cada palavra em maiúscula, como no Início) · "Para te ajudar a acertar o primeiro alvo, preciso entender onde você está hoje. Assim, a gente ajusta o caminho ao seu ritmo desde o início." · "6 perguntas · cerca de 2 minutos · pule o que quiser" · **Começar** e "Agora não" |
| 1 | Seu momento | "O que você está fazendo hoje?" · várias: Estudo; Trabalho com carteira assinada; Trabalho como autônoma ou PJ; Faço estágio ou sou aprendiz; Estou procurando trabalho; Sou empreendedora; Estou mudando de área |
| 2 | Formação | "Qual é a sua formação?" · uma: Ensino médio; Curso técnico; Graduação em andamento; Graduação concluída; Especialização ou MBA; Mestrado; Doutorado |
| 3 | Sua área | "Em que parte de STEM você está, ou quer estar?" · até três: Desenvolvimento de software; Dados e IA; Infraestrutura e segurança; Produto e design; Engenharias; Ciências exatas e da natureza; Saúde e biotecnologia; Ainda estou descobrindo · campo "Cargo atual ou que você busca" (opcional, até 80 caracteres, com sugestões de uma lista fixa de umas 30 ocupações comuns em STEM, no domínio do app; só ajuda a digitar, e o backend recebe texto) |
| 4 | Experiência | "Há quanto tempo você trabalha na área?" · uma: Ainda não trabalhei na área; Menos de 1 ano; 1 a 3 anos; 3 a 6 anos; 6 a 10 anos; Mais de 10 anos |
| 5 | Onde você está | "Em que estado você mora?" · lista dos 27 estados e "Moro fora do Brasil" |
| 6 | Seu alvo | "Qual é o seu alvo agora?" · uma: Encontrar uma oportunidade; Ganhar o que eu valho; Planejar meu próximo passo |
| 7 | Extra, opcional | "Quer ajudar a medir a desigualdade em STEM?" · faixa de idade, cor ou raça (categorias do IBGE), identidade de gênero, cada uma com "Prefiro não informar" · caixa de autorização · "Pular esta parte" e "Compartilhar e continuar" |
| 8 | Resumo | "Seu ponto de partida, {nome}." · cada resposta com "Alterar" · **Ir para Meus Alvos** |

Cada pergunta mostra o número grande (decorativo), a pergunta como `h1` e a linha **"Por que perguntamos:"** com o motivo (textos do canvas). O texto de cada pergunta e de cada opção fica num módulo só do domínio, junto do código que o backend aceita.

**Gravar:** "Continuar" grava a pergunta da tela (`PUT /v1/perfil` com o perfil inteiro de agora) e só então avança. Sem resposta, o botão vira "Pular esta pergunta" e avança sem gravar. No resumo, "Ir para Meus Alvos" grava `onboarding: "concluido"`.

**Parar e retomar:** "Agora não" (passo 0) e "Terminar depois" (passos 1 a 7) levam ao Início. Como abrir o fluxo já grava `dispensado` (abaixo), fechar a aba ou voltar pelo navegador no meio dá no mesmo, e o fluxo nunca reabre sozinho. No Início, com `onboarding: "dispensado"` e alguma pergunta de 1 a 6 sem resposta, um cartão "Complete seu perfil · faltam N perguntas", com uma barra das respondidas (decorativa: o texto já diz quantas faltam), leva a `/boas-vindas`, que abre na primeira pergunta sem resposta, já com as respostas dadas (com as 6 respondidas, abre no resumo).

**Quando abre sozinho:** ao entrar numa tela logada, se `GET /v1/perfil` diz `onboarding: null`, o app leva a `/boas-vindas` (contas antigas também) e, ao abrir, grava `onboarding: "dispensado"` ("já foi oferecido"); o fim do fluxo troca para `concluido`. Se essa gravação falhar, o `PerfilDaConta` lembra, só na memória, que já ofereceu nesta sessão, e não redireciona de novo (decisão minha, depois da revisão: sem um estado assim, quem fechasse a aba no meio seria levada de volta a cada visita). Falha ao ler o perfil **não bloqueia**: o app segue normal, sem redirecionar, e tenta de novo na próxima abertura. Um destino guardado do login (`voltarPara`) vence o onboarding: ela chega aonde pediu, e o fluxo aparece na próxima tela logada que ela abrir sem destino.

**Alterar:** "Alterar" no resumo abre a pergunta e o botão vira "Salvar e voltar ao resumo". Em Minha conta, "Alterar" abre `/boas-vindas?pergunta=N&voltar=conta`, que mostra só aquela pergunta e volta para a conta ao salvar ou cancelar. O parâmetro só aceita 1 a 7 e o destino só `conta`.

**Tela extra:** ao abrir, lê `GET /v1/dados-de-impacto` (texto e versão da autorização, e as respostas já compartilhadas, que vêm marcadas). "Compartilhar e continuar" só fica ativo com ao menos uma resposta e a autorização marcada. Grava em `PUT /v1/dados-de-impacto`, separado do perfil, com a versão do texto de autorização que o backend devolve. "Pular esta parte" não grava nada e, se ela já tinha compartilhado antes, não apaga (apagar é em Minha conta). O texto da autorização vem do backend, não do app. Se o `PUT` responder 409 `consentimento_desatualizado`, a tela relê o texto, desmarca a autorização e avisa que o texto mudou. No resumo, a linha "Estatísticas de impacto" mostra "Compartilhadas" ou "Não compartilhadas" (só isso, sem as respostas) e "Alterar" abre o passo 7.

## Minha conta e Início

- **Minha conta, bloco "Seu perfil":** uma linha `Dado` por pergunta, com o texto da resposta e "Alterar" ou, sem resposta, "Sem resposta" e "Responder". Embaixo, "Apagar respostas" com confirmação (`DELETE /v1/perfil`: apaga as respostas e grava `onboarding: "concluido"`, para nem o fluxo nem o cartão do Início voltarem; ela ainda pode responder pelo "Responder").
- **Minha conta, bloco "Dados de impacto":** "Compartilhados, sem seu nome, em {data}" com o que ela marcou e "Apagar e retirar autorização" (com confirmação, `DELETE /v1/dados-de-impacto`), ou "Não compartilhados" e "Responder" (abre o passo 7 com `voltar=conta`).
- **Início:** o cartão de retomar descrito acima. O alvo escolhido ainda não muda o Início; isso vem com as telas de cada alvo.

## Celular, web e PWA

- **Até 64rem (celular e tablet):** uma coluna. Número da pergunta menor (até 96 px), pergunta, "por que", opções em lista de largura inteira e os botões "Voltar" e "Continuar" fixos no rodapé, acima da área segura (`env(safe-area-inset-bottom)`), ao alcance do polegar. O rodapé vira parte da rolagem em tela baixa (menos de 32rem de altura), como o `rodape-do-chat`.
- **A partir de 64rem:** duas colunas, pergunta à esquerda e opções à direita, como no canvas.
- **320 px:** nada corta nem rola de lado; opção com texto longo quebra a linha. Teste de largura em 320 e 1024 px (`src/testes/largura.ts`).
- **PWA instalado:** a moldura respeita `px-seguro` e as áreas seguras; nenhuma rota nova de `/api` no service worker (a regra do `pwa.ts` segue).
- Alvos de 44 px ou mais; fonte de 16 px nos campos, para o iOS não dar zoom.

## Acessibilidade

- Escolha única é `<input type="radio">` nativo, e várias são `<input type="checkbox">`, dentro de `<fieldset>` com `<legend>` (a dica). As opções são rótulos grandes com o círculo de marcação desenhado; a seleção não depende só da cor (o círculo ganha o visto). O canvas usou botões; o código usa os campos nativos, que já dão setas, espaço e leitura de leitor de tela.
- Com três áreas marcadas, as outras ficam `disabled`, e a dica diz "Até três. Desmarque uma para trocar."
- A cada passo, o foco vai para o `h1` da pergunta (como em `useTrocaDeTela`) e o título da página muda ("Pergunta 2 de 6 · Artemis").
- A barra da flecha é decorativa (`aria-hidden`); o texto "Pergunta N de 6" fica visível e é lido.
- "Alvo definido…" é anunciado numa região viva (`AvisoAnunciado`).
- `axe` em cada passo, nos dois tamanhos.

## Visual e movimento

Mesmos tokens de `estilo.css` (creme, ameixa, vermelho, rosado; DM Serif Display e DM Sans); nenhuma cor nova. Entram tokens de movimento no `@theme` (`--ease-saida: cubic-bezier(.16,1,.3,1)`, durações de 180 ms para estado, 400 ms para elemento e 900 ms para a flecha), descritos no `design-system.md`.

- **Momento de destaque:** a flecha da barra anda a cada resposta e, ao escolher o alvo, acerta o centro (o centro enche de vermelho e um anel se abre duas vezes). Só `transform` e `opacity`/largura da barra, sem biblioteca (CSS).
- Entrada de cada passo: subida de 24 px com opacidade, 400 ms, em grupo (não opção por opção).
- `prefers-reduced-motion`: a regra global já zera as animações; a flecha pula para a posição e o anel não aparece.
- Fica de fora o ruído (grão) de fundo do canvas: exigiria uma imagem nova sem ganho de uso.

Peças novas, todas em `src/ui/onboarding` e no catálogo: `EstruturaDoOnboarding`, `BarraDaFlecha`, `Opcoes` (rádio ou caixa, com `maximo`), `CartaoDeAlvo` (rádio grande), `PorQuePerguntamos`, `CartaoDeRetomar` (Início). Componentes genéricos que já existem são reaproveitados (`Botao`, `Campo`, `Dado`, `Cartao`, `CaixaDeAceite`, `Aviso`, `AvisoAnunciado`, `TituloDeSecao`).

## Camadas

- `dominio/perfil.ts`: tipos, códigos e textos das perguntas, limite de três áreas, "primeira pergunta sem resposta", "faltam N", e a leitura segura de `?pergunta=`.
- `aplicacao/perfil/`: `PortaPerfil` (ler, gravar, apagar o perfil; ler, gravar, apagar os dados de impacto), `PerfilDaConta` (por conta, como o `ConversasDaConta`: guarda o perfil lido e se a leitura falhou) e `useOnboarding` (passo atual, rascunho da tela, gravar e avançar).
- `adaptadores/perfilHttp.ts`: rotas `/v1/perfil` e `/v1/dados-de-impacto` pelo cliente, com o prazo padrão de 15 s e passando por `naSessao` e `conferirConta`, como as outras rotas que gravam dado da conta.
- `ui/telas/Onboarding.tsx` e `ui/onboarding/*`; o redirecionamento numa guarda nova, `ComOnboardingResolvido`, dentro de `TelasComAbas`.

## Erros

| Situação | O que ela vê |
|---|---|
| Falha ou sem resposta ao gravar uma pergunta | fica na pergunta, com a resposta marcada, `Aviso` de erro e "Tentar de novo"; "Pular esta pergunta" continua disponível |
| 422 ao gravar | não deveria acontecer (os códigos vêm do domínio); mensagem genérica e a resposta fica marcada |
| Falha ao gravar dados de impacto | fica na tela extra, com "Tentar de novo"; não afirma que compartilhou |
| Falha ao ler o perfil ao abrir | o app segue sem onboarding; Minha conta mostra `FalhaDeConexao` no bloco |
| 401 | o fluxo de sessão encerrada; o rascunho da tela é descartado |
| Conta trocada em outra aba | o aviso de conta trocada de sempre; o rascunho é descartado |

## Privacidade

- Respostas só na memória até gravar; nada em `localStorage`, `sessionStorage`, URL (o `?pergunta=` leva só o número), log ou console.
- Os dados de impacto nunca entram no `PerfilDaConta` nem em nenhum estado compartilhado com o Oráculo; só a tela extra e o bloco de Minha conta os leem.
- Textos da finalidade, na tela extra: "Estas respostas servem só para contarmos, de forma agregada, quem a Artemis está alcançando. Elas não mudam nada do que você vê." e as três garantias do canvas. Texto final depende da docs#51.
- Faixa de idade inclui "Menos de 18": a docs#51 decide se adolescentes podem responder a tela extra; até lá, a opção existe e o backend trata como as outras.

## Testes

- Domínio: códigos e textos, três áreas, primeira sem resposta, `?pergunta=` hostil.
- Telas com o `servidorFalso`: aparece no primeiro acesso; não aparece com concluído ou dispensado; pular grava só o estado; "Continuar" grava a pergunta e só depois avança; falha ao gravar mantém a resposta; retomar abre na primeira sem resposta; "Alterar" de Minha conta volta para a conta; tela extra exige autorização; dados de impacto nunca vão em `/v1/perfil` nem em `/v1/conversas`.
- `axe` e largura (320 e 1024 px) em cada passo.
- Catálogo com as peças novas (o teste do catálogo já falha se faltar).

## Docs

README (fluxo e rotas novas), `AGENTS.md` (regras do perfil e dos dados de impacto), `docs/design-system.md` (peças e tokens de movimento), e no artemishub_docs a página do frontend e o ADR-016 (docs#86), com os PRs citados entre si.

## Ordem de entrega

O contrato é o do desenho do backend. O front é construído contra o `servidorFalso` com esse contrato e gera os tipos do `contratos/openapi.json` quando o backend#42 for mesclado; o PR do front entra depois do backend (decisão minha). O ADR-016 entra junto com o backend.

## O que fica para quem constrói

Nomes de arquivos internos, divisão em componentes menores e os textos de erro, dentro das regras acima e do `design-system.md`.
