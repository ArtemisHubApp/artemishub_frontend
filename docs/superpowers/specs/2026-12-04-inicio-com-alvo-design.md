# Design: Início com o alvo e o roadmap de carreira

**Issue:** artemishub_frontend#28 (S2, risco R2: contrato novo entre frontend e backend). Backend: artemishub_backend#46 (RF-16, parte da artemishub_backend#4).
**Data:** 04/12/2026 (atualizada com o bloco da Rede, os sobretítulos e o item de menu). **Estado:** proposta visual aprovada pela Amanda em 04/12 (quadro 13 do canvas [Artemis: telas mínimas](https://claude.ai/artifact/WziZHCMtrVnno3iBK41LoU), link privado, com os casos de perfil no Tweaks); progresso gravado no backend e "Trocar alvo" gravando no perfil aprovados em 04/12.

## Por que

O onboarding pergunta o alvo ("Encontrar uma oportunidade", "Receber um salário justo", "Planejar meu próximo passo") e diz que ele "decide o que aparece primeiro no início". Hoje o Início ignora a resposta: só saúda e leva ao Oráculo. O RF-16 pede que a usuária consulte o plano e atualize o estado das ações (não iniciada, em andamento, concluída), e nada no produto faz isso.

## Objetivos

1. Com alvo no perfil, o Início mostra o alvo, a frase dele e um roadmap de três etapas, com o botão da próxima ação.
2. A usuária muda o estado de cada etapa ("Concluí" e "Desfazer"); abrir a ação da etapa a marca como em andamento. O estado fica no backend e volta em outro aparelho.
3. Sem alvo, ela escolhe um dos três; "Trocar alvo" volta para essa escolha. A escolha grava `alvo` no perfil.
4. Os blocos "Seu lugar no mercado" e "Seu ponto de partida" só mostram dado que existe.
5. Um bloco da Rede Artemis liga o alvo a uma conversa de outras mulheres de STEM, com a publicação mais recente do tema do alvo ou um convite.
6. Celular primeiro, de 320 a 1440 px, por teclado e leitor de tela.

## Fora do escopo

- O "+" do Figma (etapas criadas pela usuária) e o plano gerado pela IA (RF-15).
- Experiência na faixa (artemishub_frontend#27): a frase do mercado não fala de experiência.
- Deduzir etapas feitas do que ela já fez (currículo guardado, conversa aberta): só ela muda o estado.

## Anti-objetivos (falha mesmo funcionando)

- Estado mostrado só pela cor (o leitor de tela precisa ouvir "Concluída", "Em andamento").
- Número de exemplo ou faixa sem fonte no Início; bloco vazio com rótulos sem valor.
- Perder o progresso de um alvo ao trocar para outro.
- Clique em "Concluí" que some sem aviso quando a gravação falha.

## Contrato (backend#46)

| Rota | Corpo | Resposta |
|---|---|---|
| `GET /v1/plano` | | `{"etapas": [{"alvo", "etapa", "estado", "atualizado_em"}]}`, só as etapas com linha guardada |
| `PUT /v1/plano/{alvo}/{etapa}` | `{"estado"}` | a etapa gravada; 422 para alvo, etapa ou estado fora da lista |

Etapas por alvo, na ordem: `valor` = `faixa`, `argumentos`, `treino`; `oportunidade` = `curriculo`, `bolsas`, `candidatura`; `proximo_passo` = `destino`, `caminhos`, `primeiro_passo`. Estados: `nao_iniciada`, `em_andamento`, `concluida`. Etapa ausente vale `nao_iniciada`. O backend apaga as etapas com a conta; apagar o perfil não as apaga (o alvo pode voltar).

## Tela

Rota `/alvos`, como hoje, na `Estrutura` de sempre.

1. **Topo:** saudação ("Boa tarde, Juliana · seu alvo"), o título do alvo (h1), a frase, o botão da ação da etapa atual e o link "Trocar alvo". Com as três concluídas, o botão dá lugar a "Roadmap concluído. Hora de um alvo novo?".
2. **Roadmap de carreira:** cartão branco com o sobretítulo "Roadmap de carreira", o título por alvo (h2) e a contagem "N de 3 etapas feitas". Lista ordenada (`<ol>`) com as três etapas:
   - **Etapa atual** = a primeira não concluída: círculo com borda vermelha e o botão da ação (link para o destino).
   - **Concluída:** círculo rosa com check, título riscado, "Concluído" no lugar da descrição.
   - **Em andamento:** o selo "Em andamento" ao lado do título.
   - Cada etapa tem o botão "Concluí" (vira "Desfazer"), com o nome acessível "Concluí: {título}".
   - Desfazer volta a etapa para `em_andamento`.
   - Clicar na ação de uma etapa `nao_iniciada` (no roadmap ou no topo) grava `em_andamento` antes de navegar, sem esperar a resposta.
3. **Três blocos lado a lado** abaixo do roadmap. Todos têm sobretítulo em caixa alta com a página de origem (mesmo estilo do "Roadmap de carreira"): o bloco rosa (o mesmo fundo do painel da Rede) ("Seu lugar no mercado" ou a dica) diz **"Salários & Mercado"** no alvo `valor` e **"Oráculo de Carreira"** nos outros dois; o da Rede diz **"Rede Artemis"**; o ponto de partida diz **"Seu perfil"**. No celular empilham.
   **Bloco rosa: Seu lugar no mercado** (só no alvo `valor`) e a **dica** dos outros alvos:
   - Com cargo e UF, a primeira ocupação da busca pelo cargo e a faixa da UF: "{Ocupação} {na/no/em} {estado}: a mediana é {mediana}." e "Metade ganha entre {P25} e {P75}. Fonte: {fonte}." (as mesmas funções `comPreposicao` e `formatarReais` da tela Salários & Mercado), com o link "Abrir Salários e Mercado".
   - Com cargo e UF, mas sem ocupação ou sem faixa: o bloco não aparece.
   - Sem cargo ou sem UF: "Diga seu cargo e estado para ver quanto o mercado paga e onde o seu salário fica na faixa." e o link "Escolher cargo e estado".
   - **Seu ponto de partida:** cargo, estado, experiência e formação, só os preenchidos; se faltar algum, "Falta: experiência, …" e o link "Completar em Minha conta" (senão "Ajustar em Minha conta"). Sem nenhum preenchido, o bloco não aparece e o `CartaoDeRetomar` de hoje faz o papel.
4. **Bloco da Rede Artemis** (sobretítulo "Rede Artemis", h2 pelo alvo): a publicação mais recente do tema ligado ao alvo, lida de `GET /v1/rede/publicacoes?tema=…` (primeira página, só a primeira publicação; `PortaRede.listar({ tipo: 'tema', tema })`, que já existe na staging desde a frontend#30 e o backend#47).
   - Com publicação: inicial da autora num círculo, apelido, área, selo do tema, o texto, "N curtidas · M comentários" (singular em 1) e o link para a Rede. Só leitura: curtir e comentar ficam na Rede.
   - Sem publicação do tema (lista vazia): vira um **convite**, com o título "Conecte-se com mulheres de STEM", a pergunta do alvo e o link "Fazer uma pergunta na Rede". O texto nunca diz que a Rede está vazia.
   - Falha ao carregar a publicação: mostra o convite (o bloco é um complemento; não derruba o Início nem mostra erro). Enquanto carrega, esqueleto do bloco.

   | Alvo | Tema | Título | Link com publicação | Convite (pergunta) |
   |---|---|---|---|---|
   | `valor` | Carreira | Quem já negociou | Ler na Rede Artemis | Pergunte na Rede Artemis como outras mulheres negociaram o salário. Quem já passou por isso costuma responder. |
   | `oportunidade` | Mentoria | Quem já achou uma bolsa | Ler na Rede Artemis | Pergunte na Rede Artemis onde outras mulheres acharam bolsas, estágios e programas como o que você procura. |
   | `proximo_passo` | Trocas | Quem já mudou de área | Ver as respostas na Rede | Pergunte na Rede Artemis como outras mulheres cresceram, se especializaram ou mudaram de área. |

   O convite usa sempre o link "Fazer uma pergunta na Rede". Os dois links levam a `/rede`. A publicação é de outra usuária e já passou pela moderação da Rede; o Início só mostra apelido e área, como o feed.
5. **Menu lateral:** o item "Rede Artemis" leva a `/rede`, sem a etiqueta "em breve" (já é assim na staging desde a frontend#30; o teste do menu passa a garantir isso), e o cartão "Alvo ativo" com o título do alvo e a barra "N de 3".

Títulos do roadmap e etapas (texto exato do quadro 13):

| Alvo | Título | Etapas (título · ação · destino) |
|---|---|---|
| `valor` | Da pesquisa à negociação | Ver sua faixa salarial · Ver minha faixa · `/mercado`; Juntar seus argumentos · Juntar argumentos · `/oraculo`; Treinar a negociação · Treinar a conversa · `/oraculo` |
| `oportunidade` | Do currículo à candidatura | Guardar seu currículo · Enviar meu currículo · `/oraculo`; Perguntar por bolsas e programas · Perguntar ao Oráculo · `/oraculo`; Preparar a candidatura · Preparar candidatura · `/oraculo` |
| `proximo_passo` | Da ideia ao primeiro passo | Contar onde quer chegar · Conversar com o Oráculo · `/oraculo`; Comparar os caminhos · Comparar caminhos · `/mercado`; Escolher o primeiro passo · Escolher o passo · `/oraculo` |

As descrições não citam cargo nem estado da usuária (o quadro usa "Analista de dados, na Bahia." só como exemplo): elas são o texto genérico do quadro, sem dado pessoal.

**Sem alvo:** o h1 "Qual é o seu próximo alvo hoje?" e os três alvos como botões (numeral, título, descrição). Escolher grava o perfil com o novo `alvo` (`PUT /v1/perfil` com o perfil inteiro, como a Minha conta faz) e mostra o roadmap.

## Regras de domínio (`src/dominio/plano.ts`, funções puras)

- `ETAPAS: Record<Alvo, readonly CodigoDeEtapa[]>` com os códigos acima.
- `estadosDoAlvo(alvo, guardadas)`: os três estados na ordem, `nao_iniciada` para os ausentes.
- `etapaAtual(estados)`: índice da primeira não concluída, ou `null`.
- `contagem(estados)`: "N de 3 etapas feitas"; com as três, "Tudo feito".
- `aoAbrir(estado)`: `em_andamento` se `nao_iniciada`, senão o mesmo (não grava nada se não mudou).
- `aoAlternar(estado)`: `concluida` → `em_andamento`; os outros → `concluida`.

## Estados

- **Carregando:** perfil e plano carregam juntos; até chegarem, só a saudação e um esqueleto do roadmap.
- **Falha ao carregar:** o `FalhaDeConexao` de sempre, com "Tentar de novo".
- **Falha ao gravar uma etapa:** a tela muda na hora (otimista); se o `PUT` falhar, volta ao estado anterior e anuncia "Não deu para salvar. Tente de novo." numa região `aria-live`.
- **Falha ao gravar o alvo:** continua na escolha, com o mesmo aviso.
- **Sessão expirada (401):** o caminho das outras telas.

## Arquitetura no frontend

- `dominio/plano.ts` e textos dos alvos em `dominio/alvos.ts` (título do roadmap, frase, etapas, dica).
- `aplicacao/plano/PortaPlano.ts` (`obter(): Promise<EtapaGuardada[]>`, `mudar(alvo, etapa, estado): Promise<EtapaGuardada>`), `PlanoProvider.tsx`, `usePlano.ts` (leitura, mudança otimista e reversão).
- `adaptadores/planoHttp.ts` sobre o cliente gerado; `contratos/openapi.json` copiado do backend e `tipos.gen.ts` regenerado.
- `ui/inicio/`: `TopoDoAlvo`, `Roadmap`, `EscolhaDeAlvo`, `LugarNoMercado` (reusa `useOcupacoes` e `useFaixaDeMercado`), `PontoDePartida`, `BlocoDaRede` (reusa `usePortaRede().listar`; um `usePublicacaoDoTema(tema)` com estados carregando, com publicação e convite); `ui/telas/Inicio.tsx` compõe os três blocos com `SobretituloDoBloco`; `CartaoDoAlvo` no `MenuLateral`.
- O tema de cada alvo e os textos do bloco da Rede ficam em `dominio/alvos.ts` (`rede: { tema, titulo, link, convite }`), sem texto de usuária.

## Testes

- Domínio: `estadosDoAlvo`, `etapaAtual`, `contagem`, `aoAbrir`, `aoAlternar`.
- Tela: sem alvo, escolher grava o perfil e mostra o roadmap; "Concluí" grava e avança a etapa atual; "Desfazer"; abrir a ação grava `em_andamento` só a partir de `nao_iniciada`; falha no `PUT` reverte e anuncia; trocar de alvo e voltar mantém o progresso; os cinco casos de perfil do quadro (completo, sem experiência, sem cargo, sem dados da RAIS, vazio); o cartão do menu acompanha a contagem.
- Rede: com publicação, o bloco mostra inicial, apelido, área, tema, texto, curtidas e comentários e o link do alvo (os três alvos pedem o tema certo: carreira, mentoria, trocas); lista vazia vira o convite do alvo, com "Conecte-se com mulheres de STEM" e "Fazer uma pergunta na Rede", e nunca contém "vazia" nem "nenhuma publicação"; falha na listagem também mostra o convite; o link leva a `/rede`; trocar de alvo pede o tema do novo alvo e descarta a resposta do anterior.
- Sobretítulos: "Salários & Mercado" no alvo `valor` e "Oráculo de Carreira" nos outros dois (bloco rosa), "Rede Artemis" e "Seu perfil", em caixa alta.
- Menu: "Rede Artemis" leva a `/rede` e não tem "em breve".
- Acessibilidade: axe sem violações nos estados; o estado de cada etapa está no texto; os botões têm nome com o título da etapa.

## Docs

README do frontend (telas), `arquitetura/frontend.md` (o Início, incluindo o bloco da Rede), `arquitetura/backend.md` e `arquitetura/visoes-c4.md` (as rotas `/v1/plano`) no `artemishub_docs` (PR próprio, citado nos dois).
