# 🌙 Artemis — Frontend

### Interface web da plataforma Artemis 💜

Este repositório contém a **interface web** do Artemis: a experiência pela qual as mulheres em STEM acessam a análise de perfil, a inteligência salarial, as recomendações de carreira e a simulação de negociação.

> 🚧 Em desenvolvimento. A aplicação funcional está prevista para a **semana 6** do roadmap.

## ✨ Telas e funcionalidades previstas

- 🏠 **Início e onboarding:** apresentação do Artemis e cadastro.
- 💼 **Análise de perfil e currículo:** envio do currículo e visualização das competências e pontos fortes.
- 💰 **Inteligência salarial:** faixas de remuneração e informações sobre desigualdade salarial.
- 🎯 **Oportunidades:** recomendações personalizadas de vagas e caminhos de carreira.
- 📈 **Desenvolvimento:** habilidades a aprimorar e sugestões de aprendizado.
- 💬 **Simulação de negociação:** conversa com a IA para praticar negociação salarial.
- 📚 **Orientação:** perguntas sobre direitos e carreira, com respostas que citam as fontes.
- 🤝 **Rede Artemis:** espaço de troca entre as usuárias, com publicações por tema, curtidas, comentários e salvas.

## 🎨 Princípios

- **Acessibilidade:** seguir as diretrizes WCAG 2.2 AA.
- **Transparência:** toda resposta gerada por IA deve mostrar as fontes utilizadas.
- **Linguagem acolhedora:** textos claros, inclusivos e sem jargão desnecessário.
- **Responsividade:** funcionar bem em celular e desktop.

## 🔌 Integrações

O frontend consome exclusivamente a API do [artemishub_backend](https://github.com/ArtemisHubApp/artemishub_backend).

## 🧰 Stack

React 19, Vite, TypeScript estrito, Tailwind 4 e React Router. Testes com Vitest, Testing Library e axe-core; acessibilidade em navegador real com Playwright, axe e Lighthouse. Os tipos da API são gerados do OpenAPI do backend com openapi-typescript. Fontes DM Sans e DM Serif Display servidas pelo próprio app.

## ▶️ Como executar

Pré-requisito: Node 26 (a versão está em `.nvmrc`; com nvm, `nvm use`).

```bash
npm ci
npm run dev
```

Abra `http://localhost:5173`. O catálogo do design system fica em `http://localhost:5173/catalogo`, só no desenvolvimento.

### Com o backend e os agentes simulados

O app chama a API em `/api/v1/...`, no mesmo endereço das telas; o Vite (`npm run dev` e `vite preview`) tira o `/api` e repassa para o backend, que continua em `/v1`. Assim o navegador vê um endereço só (sem CORS). O prefixo é definido num lugar só, `src/adaptadores/api/prefixo.ts`, e no deploy o gateway precisa fazer o mesmo ([backend#6](https://github.com/ArtemisHubApp/artemishub_backend/issues/6)). Suba o backend seguindo o README do [artemishub_backend](https://github.com/ArtemisHubApp/artemishub_backend): Postgres, migrações, os agentes simulados e a API (seção "Agentes simulados e OpenAPI, para o frontend"). No `.env` do backend, use `ARTEMIS_ORIGEM=http://localhost:5173` e, para testar no Safari, `ARTEMIS_COOKIE_SEGURO=false`.

`ARTEMIS_ORIGEM` precisa ser exatamente o endereço aberto no navegador: `http://localhost:5173` e `http://127.0.0.1:5173` são origens diferentes, e com a errada login e cadastro respondem 403.

Sem sessão, o console do navegador mostra `Failed to load resource: 401` para `GET /api/v1/conta` (e linhas parecidas em 409 e 422). É esperado: quem escreve é o navegador, e é assim que o app descobre que não há sessão.

A API é procurada em `http://127.0.0.1:8000`. Para outro endereço:

```bash
ARTEMIS_API_URL=http://127.0.0.1:9000 npm run dev
```

A sessão fica num cookie `HttpOnly` gravado pela API: o app não lê nem guarda o token. Se não der para falar com a API ao entrar, ela continua na tela, com o e-mail digitado, o motivo e o botão "Verificar de novo", porque o cookie pode ter sido gravado. Se o cookie for de outra conta que não a do e-mail digitado, o app avisa em vez de abri-la. Cada pedido espera até 15 s; enquanto um login, cadastro ou saída não volta, os outros envios ficam bloqueados. Telas: `/entrar`, `/criar-conta`, `/privacidade` (pública), `/alvos` (Início, para onde vai depois do login), `/oraculo` e `/oraculo/:id` (o Oráculo de Carreira), `/conta` (Minha conta, pelo avatar: nome e e-mail em leitura, lápis para trocar o nome, "Meu currículo", "Minhas conversas" e Sair), `/mercado` (Salários & Mercado: faixa da RAIS por cargo e estado, com o cargo e o estado do perfil já preenchidos; o salário digitado fica só no navegador), `/mercado/vagas` (a aba Vagas de Salários & Mercado: vagas de STEM com busca, filtros de estado, modelo, nível, afirmativas e salvas, todos na URL, e a faixa da RAIS do cargo em cada card, com o link para `/mercado?cbo=&uf=&cargo=`; contrato proposto em artemishub_backend#4, [spec](docs/superpowers/specs/2026-12-04-vagas-e-academia-design.md)) e `/academia` (Academia Artemis: cursos, programas, projetos e eventos, com o carrossel do que fecha em até 14 dias, tipo, preço e formato na URL, salvar e "Ver no site"; mesmo contrato proposto). Salários e Vagas são pílulas de navegação abaixo do título; o menu continua com um item só. Apagar a conta ainda não existe. Conversas: "Apagar" em cada uma da lista do Oráculo e "Apagar todas as conversas" em Minha conta, as duas com confirmação (`DELETE /v1/conversas/{id}` e `DELETE /v1/conversas`; a que o backend já não tem conta como apagada).

### Currículo (opcional)

O clipe do Oráculo envia um PDF, JPEG ou PNG (até 10 MB; PDF até 5 páginas) para o backend ler (até 120 s), mostra o texto para conferir e só então o guarda e liga à conversa atual. Em Minha conta, "Meu currículo" mostra, troca e apaga. Com o currículo ligado, um aviso junto do campo permite desligar; conversas novas nascem ligadas quando há um guardado. A Artemis analisa o currículo quando a pergunta é sobre ele; se a análise falhar, o chat oferece "Tentar de novo". Para ler de verdade, o backend precisa do serviço `leitor` (veja o README do backend); os testes usam respostas simuladas.

### Onboarding (`/boas-vindas`)

Na primeira entrada, o app leva a `/boas-vindas`: boas-vindas, 6 perguntas de um passo cada (situação, formação, área e cargo, experiência, estado e alvo), uma tela extra opcional e o resumo. Cada "Continuar" grava o perfil inteiro em `PUT /v1/perfil`; sem resposta, o botão vira "Pular esta pergunta". Abrir o fluxo já grava `onboarding: "dispensado"`, para ele nunca reabrir sozinho; "Ir para Meus Alvos" grava `concluido`. "Terminar depois" volta ao Início, que mostra "Complete seu perfil · faltam N perguntas" para retomar.

A tela extra (faixa de idade, cor ou raça, gênero) grava em `PUT /v1/dados-de-impacto`, separada do perfil, só com a autorização marcada; o texto da autorização vem do backend. Em Minha conta, "Seu perfil" mostra e altera cada resposta (`/boas-vindas?pergunta=N&voltar=conta`) e apaga tudo (`DELETE /v1/perfil`); "Dados de impacto" mostra o que foi compartilhado e retira a autorização (`DELETE /v1/dados-de-impacto`). Decisão em [ADR-016](https://artemishubapp.github.io/artemishub_docs/adr/016-perfil-e-dados-de-impacto/); desenho em `docs/superpowers/specs/2026-12-03-onboarding-design.md`.

### Início (`/alvos`, "Meus Alvos")

Com `alvo` no perfil, o Início mostra o alvo, a frase dele e um roadmap de três etapas (RF-16). Cada etapa tem estado `nao_iniciada`, `em_andamento` ou `concluida`, guardado no backend (`GET /v1/plano` e `PUT /v1/plano/{alvo}/{etapa}`): só ela muda, pelos botões "Concluí" e "Desfazer" (desfazer volta para em andamento), e abrir a ação de uma etapa não iniciada a marca em andamento. A mudança aparece na hora; se a gravação falhar, só aquela etapa volta e o app avisa "Não deu para salvar. Tente de novo.". Sem alvo, ela escolhe um dos três (grava `alvo` em `PUT /v1/perfil`); "Trocar alvo" volta à escolha e o progresso de cada alvo é mantido. Abaixo do roadmap, três blocos com o sobretítulo da página de origem: "Salários & Mercado" (a mediana e a faixa do cargo no estado, só no alvo `valor`, e só com dado) ou "Oráculo de Carreira" (a dica do alvo), "Rede Artemis" (a publicação mais recente do tema do alvo, ou um convite a perguntar na Rede) e "Seu perfil" (cargo, estado, experiência e formação preenchidos). No computador, o menu lateral mostra o cartão "Alvo ativo" com "N de 3". Decisões em [docs/superpowers/specs/2026-12-04-inicio-com-alvo-design.md](docs/superpowers/specs/2026-12-04-inicio-com-alvo-design.md).

### Oráculo de Carreira

A conversa é criada no primeiro envio. A pergunta (até 1.000 caracteres) espera até 75 s; se a conexão falhar, o app relê a conversa antes de oferecer novo envio, para não duplicar a pergunta. Antes de enviar e depois de ler, confere se o cookie ainda é da conta da tela (outra aba pode ter trocado). O texto digitado fica só na memória e volta se a sessão vencer e a mesma conta entrar de novo. Para testar as falhas com os agentes simulados, ponha `#lento` ou `#erro` na pergunta.

As respostas da Artemis mostram o Markdown formatado (negrito, itálico, listas, títulos e links `https`, com o domínio de destino à vista); o texto digitado por ela fica literal, e nada é lido como HTML.

### Rede Artemis (`/rede`)

Feed das publicações das usuárias, com os filtros Para você, Carreira, Trocas, Mentoria e Salvas na URL (`/rede?tema=trocas`, `/rede?salvas=1`). A publicação tem texto (até 1.000 caracteres), tema obrigatório e uma imagem opcional (PNG, JPG ou WebP até 5 MB, conferida antes de enviar; o backend recodifica sem metadados). A descrição da imagem é opcional; sem ela, o texto alternativo é "Imagem enviada por {apelido}". Curtir e salvar mudam na hora e voltam se a chamada falhar; publicar, comentar (até 500) e excluir esperam a resposta. O feed e os comentários abertos se releem sozinhos a cada 30 s com a aba visível e ao voltar para a aba ou janela (sem push em tempo real): curtidas e comentários de outras pessoas mudam na hora, as publicações novas viram o botão "Ver N novas publicações" para não empurrar a leitura, e falha na releitura não troca a lista por erro. O texto delas é sempre texto, nunca HTML. Moderação, denúncia e bloqueio ainda não existem (spec em `docs/superpowers/specs/2026-12-04-rede-artemis-design.md`).

### Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run lint` | ESLint, inclusive as fronteiras entre camadas e a proibição de cor hexadecimal nas telas |
| `npm test -- --run` | testes uma vez (sem `--run`, fica observando). Inclui um `vite build` de produção de verdade, numa pasta temporária, para conferir que o catálogo fica fora, o manifest e os ícones, e que o service worker não toca em `/api` |
| `npm run build` | confere os tipos e gera o `dist/` |
| `npm run tipos` | gera `src/adaptadores/api/tipos.gen.ts` de `contratos/openapi.json` |
| `npm run tipos:conferir` | falha se os tipos gerados estiverem desatualizados |
| `npm run a11y` | acessibilidade em navegador real (veja abaixo); na primeira vez, rode antes `npx playwright install chromium webkit` |

O `contratos/openapi.json` é cópia do arquivo de mesmo nome no backend, que é a fonte da verdade. Mudou lá? Copie, rode `npm run tipos` e commite os dois.

### Acessibilidade na CI

O job `acessibilidade` do CI (e `npm run a11y`) faz o build, serve com `vite preview` e abre cada tela no Chromium (celular 390×844 e desktop 1280×800) e no WebKit, o motor do Safari (iPhone 14 e Desktop Safari, nos mesmos tamanhos), no tema claro e no escuro (pelo tema do sistema; o Lighthouse só no claro), com a API simulada (`e2e/api.ts`; não precisa de backend). Reprova o PR se:

- o axe achar violação `critical` ou `serious` (em Chromium e em WebKit) das regras WCAG 2.0, 2.1 e 2.2, níveis A e AA, **inclusive contraste** (o axe dos testes de unidade roda no jsdom e não mede cor). `moderate` e `minor` aparecem como anotação no relatório;
- a nota de acessibilidade do Lighthouse ficar abaixo de 90 (só Chromium);
- o primeiro Tab não cair em "Pular para o conteúdo" (exceto nas telas listadas com motivo em `e2e/wcag22.spec.ts`) ou o foco do teclado não aparecer (só Chromium: no Safari o Tab não foca links), ou a tela rolar para o lado a 320 px (nos dois motores).

**Tela nova** precisa de uma linha em `e2e/telas.ts` (e das rotas que ela pede em `e2e/api.ts`); `testes/telas-e2e.test.ts` falha se uma rota do `App.tsx` ficar de fora. Violação que não dá para corrigir já vai para `EXCECOES_DO_AXE` (`e2e/axe.ts`) com regra, tela e motivo, citando a issue. Os relatórios (HTML do Playwright e um HTML do Lighthouse por tela e tamanho) ficam em `e2e/relatorios/` e, na CI, no artefato `relatorios-de-acessibilidade`.

O WebKit do Playwright não é o Safari de verdade, e Firefox e aparelho real não rodam na CI: esses testes são manuais (veja a [matriz de compatibilidade](https://github.com/ArtemisHubApp/artemishub_docs/blob/staging/docs/produto/compatibilidade.md)). Na primeira vez, `npx playwright install chromium webkit`.

### Organização

| Pasta | Papel |
|---|---|
| `src/dominio` | tipos e regras puras, sem React |
| `src/aplicacao` | casos de uso, hooks e portas (`PortaSessao`, `useSessao`) |
| `src/adaptadores` | cliente HTTP e tipos gerados do OpenAPI |
| `src/ui` | `componentes`, `telas`, `catalogo` e os tokens em `estilo.css` |
| `src/main.tsx` | único ponto que liga as camadas |

As dependências só apontam para dentro (`ui` → `aplicacao` → `dominio`), e o lint reprova o contrário. Tokens, componentes e como criar um novo: [docs/design-system.md](docs/design-system.md).

## 📲 Instalar como app

O Artemis é um PWA: dá para instalar e abrir em janela própria. Só vale no build (`npm run build`), servido por HTTPS ou em `localhost`; no `npm run dev` o service worker fica desligado, e abrir pelo IP da rede em HTTP não instala. Para testar aqui: `npm run build` e `npx vite preview` (com `ARTEMIS_ORIGEM` do backend igual ao endereço do preview).

| Onde | Como instalar |
|---|---|
| Chrome no computador | ícone de instalar na barra de endereço, ou menu ⋮ → "Transmitir, salvar e compartilhar" → "Instalar página como app" |
| Android (Chrome) | menu ⋮ → "Adicionar à tela inicial" → "Instalar" |
| iPhone e iPad (Safari) | botão Compartilhar → "Adicionar à Tela de Início" |

Os nomes dos menus mudam um pouco entre versões. No iOS o app instalado não aproveita a sessão do Safari: é preciso entrar de novo.

O service worker guarda só o shell e os arquivos estáticos. Nada de `/api` é guardado nem interceptado (dado pessoal, LGPD): sem rede, o app abre e mostra "Sem conexão". Quando há versão nova, o app avisa no topo e só recarrega quando ela toca em "Atualizar"; a procura acontece ao abrir ou recarregar. No deploy, o gateway deve servir `/sw.js` e `/index.html` com `Cache-Control: no-cache`.

### Imagem Docker (gateway Caddy)

O [Dockerfile](Dockerfile) gera o bundle em `node:26-alpine` e serve os arquivos estáticos via Caddy usando o [Caddyfile](Caddyfile), que encaminha `/api/*` para `BACKEND_URL` (removendo o prefixo `/api`), responde `/healthz`, aplica cabeçalhos básicos de segurança (`X-Content-Type-Options` e `Referrer-Policy`), `Cache-Control: no-cache` em `/index.html` e `/sw.js` e cache longo imutável em `/assets/*`:

```bash
docker build -t artemis-gateway .
docker run --rm -e BACKEND_URL=http://host.docker.internal:8000 -p 8080:80 artemis-gateway
```

No `push` para `main`, pelo workflow `Release` (com tags `X.Y.Z` e `X.Y`) ou por `workflow_dispatch`, [.github/workflows/image.yml](.github/workflows/image.yml) publica `ghcr.io/artemishubapp/artemis-gateway` (`linux/amd64`). Em `pull_request`, o workflow apenas valida o build sem publicar.

## 📋 Contribuindo

As tarefas são acompanhadas no [kanban do projeto](https://github.com/orgs/ArtemisHubApp/projects). Ao abrir um PR, inclua `Closes #<número>` na descrição para que a issue seja movida automaticamente.

## 🗂️ Repositórios do projeto

| Repositório | Responsabilidade |
|---|---|
| [artemishub_docs](https://github.com/ArtemisHubApp/artemishub_docs) | Documentação, decisões de arquitetura e kanban do projeto |
| [artemishub_frontend](https://github.com/ArtemisHubApp/artemishub_frontend) | Interface web da plataforma |
| [artemishub_backend](https://github.com/ArtemisHubApp/artemishub_backend) | API, regras de negócio, autenticação e persistência |
| [artemishub_agents](https://github.com/ArtemisHubApp/artemishub_agents) | Sistema multiagentes LLM, multimodalidade e modelos de ML |
| [artemishub_rag](https://github.com/ArtemisHubApp/artemishub_rag) | Base de conhecimento, indexação e recuperação com citações |

## 👩‍💻 Nossa equipe

Desenvolvido pelo **Grupo 11**. Todas somos **AI Builders**, cada uma com uma frente principal de atuação:

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/CamilaSilvaC">
        <img src="https://github.com/CamilaSilvaC.png" width="90" alt="Camila"/><br/>
        <b>Camila</b>
      </a>
      <br/><sub>Engenharia de Dados · DevOps</sub>
    </td>
    <td align="center">
      <a href="https://github.com/AmandaElisa">
        <img src="https://github.com/AmandaElisa.png" width="90" alt="Amanda"/><br/>
        <b>Amanda</b>
      </a>
      <br/><sub>Fullstack</sub>
    </td>
    <td align="center">
      <a href="https://github.com/anajbsouza">
        <img src="https://github.com/anajbsouza.png" width="90" alt="Ana Julia"/><br/>
        <b>Ana Julia</b>
      </a>
      <br/><sub>Ciência de Dados · Engenharia de Dados</sub>
    </td>
    <td align="center">
      <a href="https://github.com/eduardaoliveirazorg-jpg">
        <img src="https://github.com/eduardaoliveirazorg-jpg.png" width="90" alt="Eduarda"/><br/>
        <b>Eduarda</b>
      </a>
      <br/><sub>Ciência de Dados · Arquitetura de Software</sub>
    </td>
  </tr>
</table>

---

<p align="center">
  <i>Artemis — Mais conhecimento, confiança e oportunidades para mulheres em STEM.</i> 💜
</p>
