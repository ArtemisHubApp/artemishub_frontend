# AGENTS.md: artemishub_frontend

As regras de SDD, Git, kanban e código limpo valem para todos os repos e moram no
[artemishub_orchestration](https://github.com/ArtemisHubApp/artemishub_orchestration) (`AGENTS.md` e a skill
`artemis-sdd`). Aqui ficam só as particularidades deste repo. Skills nunca são copiadas para cá.

## Camadas

`src/ui` → `src/aplicacao` → `src/dominio`, com `src/adaptadores` implementando as portas da aplicação.
`src/main.tsx` é o único lugar que liga tudo.

O que o ESLint (`eslint.config.js`) reprova hoje, com um exemplo por regra em `testes/lint/exemplos`:

| Pasta | Reprovado |
|---|---|
| `src/dominio` | import (estático ou `import()`) de `aplicacao`, `adaptadores`, `ui`, `react`, `react-dom`, `react-router` e subcaminhos (`react/jsx-runtime`); JSX; `fetch`, `window.fetch`, `globalThis.fetch`, `self.fetch` |
| `src/aplicacao` | import de `adaptadores`, `ui`, `react-dom`, `react-router` e subcaminhos; `fetch` e as mesmas variantes |
| `src/adaptadores` | import de `ui` |
| `src/ui` | import de `adaptadores`; `fetch` e as variantes; cor literal (hexadecimal, `rgb()`, `hsl()`, `oklch()`, `oklab()`, `lab()`, `lch()`) em valor arbitrário de classe (`bg-[...]`), em propriedade de estilo (`color`, `background`, `border`, `fill`, `stroke`, `shadow`, `outline`) e nos atributos `fill`, `stroke` e `color` |

Fora do ESLint: `src/ui/estilo.test.ts` reprova cor literal em qualquer `.css` de `src/ui` que não seja `estilo.css`.
O lint não pega import por caminho montado em tempo de execução nem tipos que vazam por reexportação; isso fica para a revisão.

## Visual

- Cores, fontes, raios, sombras e espaços próprios só como tokens em `src/ui/estilo.css`.
- Peça nova entra primeiro no catálogo (`/catalogo`, só em desenvolvimento); um teste falha se faltar algum componente ou token nele.
- Detalhes em [docs/design-system.md](docs/design-system.md).
- **Modo noturno:** todo token de cor tem valor no escuro (o `contraste.test.ts` cobra). Vermelho de ação só como fundo:
  `text-acao` é reprovado pelo `estilo.test.ts` (use `acao-texto`, `titulo`, `titulo-marca` ou `erro`). Título em serifa
  não usa `text-marca`. `public/tema.js` repete `src/dominio/tema.ts`: mudou um, mude o outro (o `temaJs.test.ts` confere).
  A CI de acessibilidade roda cada tela nos dois temas.

## Comandos

```bash
npm ci
npm run lint
npm run tipos:conferir
npm test -- --run
npm run build
npm run a11y   # axe, WCAG 2.2 e Lighthouse em Chromium e WebKit (precisa de `npx playwright install chromium webkit` na primeira vez)
```

Tudo isso roda no CI (`.github/workflows/ci.yml`), além do título do PR, do gitleaks e da checagem de skills locais.
Os tipos da API vêm de `contratos/openapi.json`, copiado do backend: `npm run tipos` gera de novo.

## Cuidados

- **Acessibilidade na CI (`e2e/`).** Tela nova entra em `e2e/telas.ts` e as rotas que ela pede, em `e2e/api.ts` (rota sem resposta simulada derruba o teste). O Playwright não pode importar de `src/testes` os arquivos que usam o Vitest (`servidorFalso` e quem o importa); `perfil.ts` e `plano.ts` são puros e podem. Não importe `src/ui` (o `tsc` do `e2e/` não compila `.tsx`). Exceção do axe só com regra, tela e motivo em `e2e/axe.ts`. O `Dockerfile` copia os `tsconfig*.json` e o `e2e/` à mão: arquivo de configuração novo que o `tsc -b` leia precisa entrar nele, senão o build da imagem quebra.

- O app chama a API por `/api/v1/...`. O prefixo mora só em `src/adaptadores/api/prefixo.ts` (cliente e proxy do Vite
  importam dele); o proxy o tira antes do backend, que segue em `/v1`, como o `contratos/openapi.json`. Rota nova no
  cliente é escrita sem o prefixo, e nenhuma tela pode começar com `/api`. Os testes (`servidorFalso`) recusam pedido
  fora dele.
- Resposta 401 de rota protegida encerra a sessão sozinha (`criarApi` avisa o `SessaoProvider`). Rota nova protegida passa por
  `naSessao`, que também descarta resposta de antes de entrar ou sair. Não leia o corpo do login: ele traz o token.
- Só uma operação que grava o cookie por vez (login, cadastro com login automático ou saída): a sessão ignora a segunda e expõe
  `enviando`, que bloqueia os envios. Sem isso, a tela pode mostrar uma conta com o cookie de outra. Operação nova que grave o
  cookie passa por `umaPorVez`.
- Várias abas: o cookie é um só. `conferirConta` (sessão) lê `GET /v1/conta` e, se a conta mudou, a tela passa a mostrar a de
  agora, com aviso. Usam-no: a troca de nome e o Sair (antes), a criação de conversa e a pergunta (antes), a resposta da pergunta e as leituras de
  conversas (depois, por `naContaDaTela`) e a volta à aba ou janela (`useContaDaAba`). Rota nova que mostre ou grave dado da
  conta passa por ele. A troca de nome entra na fila do cookie (Sair e Entrar esperam por ela). Sair sem conseguir conferir
  segue: quem pede para sair não fica presa.
- Conversa nova confere a conta antes de criar e de novo antes de perguntar: se o cookie trocar no meio, o texto não é gravado
  em outra conta (pode sobrar uma conversa vazia).
- O estado do Oráculo vive em `src/aplicacao/oraculo`: `OraculoProvider` (acima das rotas: a porta e os rascunhos, só na
  memória) e `ConversasDaConta` (por conta: conversas abertas e a lista; a espera continua se ela for a outra tela).
- Apagar conversa (`conversasAbertas.apagar` e `apagarTodas`): confere a conta, só esquece o estado local depois de o backend
  confirmar e recusa enquanto a conversa espera resposta (`ConversaRespondendo`). A lista tira a apagada na hora.
- Pergunta que saiu sem desfecho fica anotada junto do rascunho: se a sessão vencer, o histórico lido depois diz se foi
  gravada, e o texto não volta ao campo. Com ela no ar, o aviso de conta trocada diz que pode ter sido gravada.
- Falha ao perguntar: relê a conversa antes de oferecer novo envio; sem conseguir reler, o envio fica bloqueado até
  "Verificar de novo".
- Texto dela e dos agentes nunca vira HTML (sem `dangerouslySetInnerHTML`). O Markdown é lido só nas respostas da Artemis
  (`dominio/markdown` e `dominio/trechos`). Todo link passa por `urlSegura` (`dominio/links`), e o com nome também por
  `julgarLink` (`dominio/nomeDoLink`). Regra nova nesses leitores precisa de
  teste com entrada longa e hostil, para não travar a tela.
- Oportunidades (Vagas e Academia): o contrato ainda é uma proposta (artemishub_backend#4). `OportunidadeSaida` em
  `src/adaptadores/api/cliente.ts` está escrito à mão até o backend publicar a rota no `contratos/openapi.json`; quando
  publicar, rode `npm run tipos` e troque pelo tipo gerado. A tela só usa `servidorFalso` e fixtures fictícias.
- Largura das telas logadas: uma regra só, na `Estrutura`. Tela não define largura máxima própria.
- Entrar escolhe a moldura pela largura em JS (`useTelaLarga`): `EstruturaComPainel` no computador e, no
  celular, a moldura própria das boas-vindas e a do formulário (barra com a seta "Voltar" e o aviso preso no pé), por isso a rota fica fora do layout `TelasPublicas` (senão haveria dois `main`). Teste que abre `/entrar` precisa de
  `definirLargura` (`src/testes/largura.ts`) ou de `abrirFormularioDeEntrar()` (`src/testes/entrada.ts`): na largura padrão
  (375) a tela abre nas boas-vindas, sem formulário. A troca de moldura remonta o formulário: `useFocoNaTrocaDeMoldura`
  devolve o foco ao mesmo controle (o "Mostrar senha" volta a ocultar, de propósito). Criar conta faz o mesmo: no computador,
  a `EstruturaComPainel` com o painel de destaques; no celular, a `EstruturaComBarra` (a mesma de Entrar), com a seta
  `LinkDeIcone` para `/entrar`; nos dois, sem `Cartao`. A rota dela também fica fora de `TelasPublicas`. O botão "Criar conta"
  nunca fica desabilitado: o aceite é conferido no `useCadastro` como mais um campo (`aceito`, depois da senha), e a
  recusa leva o foco à caixa pelo `name`.
- A vista do celular (boas-vindas ou formulário) é só memória da tela, nunca storage, URL ou histórico, e trava no formulário
  quando há notícia, erro, envio, dúvida da sessão ou campo preenchido, para o erro que some no começo do novo envio (ou a
  tela que estreita no meio da digitação) não devolver às boas-vindas. Depois de "Voltar", a notícia não a puxa de novo,
  mas erro novo ou dúvida da sessão puxam: são a resposta ao envio dela.
- Troca de nome sem resposta também é conferida em `GET /v1/conta` antes de afirmar; a resposta só vale para a mesma conta.
  Se a resposta vier de outra conta (cookie trocado em outra aba), a sessão é relida, a tela mostra a conta de agora e avisa.
- A tela mostra o que o cookie diz: sem resposta no login (ou se desfazer o login falhar), confere `GET /v1/conta`.
- Se essa conferência também falhar, ela fica na tela em que está (o e-mail digitado continua), com uma `duvida` no estado:
  o app não diz que ela está deslogada e `SessaoNaoConfirmada` (em Entrar e Criar conta) oferece "Verificar de novo",
  desabilitado enquanto há um envio. A verificação não usa o estado "carregando", que desmontaria a tela, e um envio novo
  descarta a verificação pendente. Quando a API responde a um envio novo, o aviso deixa de culpar a conexão, mas o verificar
  continua. A tela de espera e de falha (`ConexaoDaSessao`) fica para a abertura do app e para a releitura depois de trocar
  o nome.
- Login sem resposta só abre a conta se o e-mail do cookie for o enviado (`mesmoEmail`). Se for outro, fica a dúvida, sem
  mostrar de quem é; só o "Verificar de novo" abre o que o cookie diz.
- Todo pedido tem prazo de 15 s (`cliente.ts`), tratado como falta de resposta. A pergunta à Artemis tem prazo próprio de
  75 s (o backend desiste dos agentes em 60 s) e a leitura do currículo, de 120 s (o backend desiste do leitor em 90 s).
- Perfil (`aplicacao/perfil`): o `PerfilDaConta` guarda só o perfil, na memória (nunca os dados de impacto); a guarda
  `ComOnboardingResolvido` redireciona a `/boas-vindas` uma vez por sessão e nunca segura a tela (carregando ou com falha,
  segue). Os dados de impacto só existem na tela extra e no bloco de Minha conta (`useDadosDeImpacto`), e um teste varre os
  pedidos para garantir que não vão a outra rota; o texto da autorização vem do backend, nunca do app.
- Currículo (dado pessoal, R3): arquivo e texto só na memória (`aplicacao/curriculo`), nunca em storage, URL, log ou console;
  sair da tela ou trocar de conversa os descarta. O arquivo vai sem o nome original.
- Conversa com `usa_curriculo` leva o currículo em toda pergunta, e a nova nasce ligada quando há um guardado. Nenhuma
  pergunta pode sair com ele se ela desligou, nem sem a tela ter avisado: a regra está em `conversasAbertas.enviar`.
  Mudança no currículo passa por `curriculoNoAr`, para o aviso de conta trocada não afirmar que nada foi gravado.
- "Tentar de novo" da análise depende do texto exato de `MSG_INDISPONIVEL` dos agentes (`perguntaARepetir`, em
  `dominio/conversa.ts`): mudou lá, mude aqui.
- Service worker (`pwa.ts`): só precache do shell e dos arquivos estáticos. Nunca `runtimeCaching`, nunca nada de `/api`;
  `testes/build.test.ts` roda o `sw.js` gerado e falha se a regra quebrar. Quem registra é `src/adaptadores/atualizacaoPwa.ts`,
  que não recarrega sozinho (nem quando outra aba atualiza). Arquivo estático de tipo novo precisa entrar no `globPatterns`.
- Não há `lazy()` no build de produção (o do catálogo é só de desenvolvimento). Se entrar um, trate a falha ao carregar o
  pedaço: quem não tocou em "Atualizar" segue na versão antiga, e os arquivos dela somem do cache e do servidor.
- Ícones do app (`public/icones`): o emblema oficial (a versão grande, `docs/assets/images/brand/emblem-light.png` no
  artemishub_docs) sobre o `fundo`; no maskable, tudo dentro do círculo seguro (raio de 40%).
- Dados de teste só com `@example.com`. Nada de token, e-mail ou mensagem no console.
- Versões das dependências fixas no `package.json`, sem `^` nem `~`.
