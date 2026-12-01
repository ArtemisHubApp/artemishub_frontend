# Frontend mínimo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** a usuária cria conta, entra, conversa com a Artemis no Oráculo de Carreira, reabre conversas e apaga o que quiser, pelo navegador.

**Architecture:** SPA React que fala só com `/api/v1` do mesmo endereço (o proxy do Vite, no desenvolvimento, tira o `/api`; frontend#12). Sessão em cookie `HttpOnly`. Camadas `ui` → `aplicacao` → `dominio`, com `adaptadores` ligados por portas; telas nunca chamam `fetch`. Os agentes são simulados por um servidor local no contrato v1.

**Tech Stack:** React 19, Vite, TypeScript estrito, Tailwind 4, React Router, openapi-typescript, Vitest, Testing Library, axe, Playwright; no backend, o que já existe.

**Spec:** `docs/superpowers/specs/2026-11-24-frontend-minimo-design.md` (aprovado em 24/11).

## Entrega em PRs

| PR | Repo | Tasks | Issue |
|---|---|---|---|
| 1 | backend | 1 e 2 | backend#23 |
| 2 | frontend | 3 e 4 (com o avatar, o nome e o Sair da 6) | sub-issue da frontend#2 |
| 3 | frontend | 5 e 6 | sub-issue da frontend#2 |
| 4 | frontend e docs | 7 | sub-issue da frontend#2 e issue no docs |

Cada task: um subagente implementa, outro revisa e um terceiro faz o QA com o produto no ar. Nas tasks 3 a 7, o QA confere a tela em celular, tablet e computador. Nenhuma chamada a LLM. O spec e o plano vão no PR 2. Merge só com ok da Amanda.

## Global Constraints

- Sessão: cookie `artemis_sessao`, `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/`, 60 minutos. O token nunca vai para `localStorage`, `sessionStorage`, URL ou console.
- Com cookie, POST e DELETE exigem `Origin` igual a `ARTEMIS_ORIGEM`; senão, 403. `Authorization` presente tem prioridade e dispensa `Origin`.
- Quem fala é "Artemis"; "Oráculo de Carreira" é a aba. Outras abas: "em breve".
- Paleta do site (GitHub Pages): ameixa `#53063a`, ameixa escura `#25031a`, vermelho `#a60c0b`, creme `#f5f2e9` e `#ece6d6`, rosado `#e9cfd9`, coral `#ff6b5e` (só detalhe, nunca texto pequeno), tinta `#2a1020`; tons neutros derivados entram como tokens. Logo do site, com cada imagem abaixo de 60 KB. Fontes DM Sans e DM Serif Display servidas pelo app.
- Texto da usuária e dos agentes nunca vira HTML. Só links `https`, com `rel="noopener noreferrer"`. O Markdown é formatado só nas respostas da Artemis (frontend#18).
- Clean architecture (`codigo-limpo.md` do orquestrador); dependências só apontam para dentro, e o lint reprova o contrário:
  - `src/dominio`: tipos e regras puras (estado de uma pergunta, limites, texto com links). Sem React, sem `fetch`, sem tipo gerado.
  - `src/aplicacao`: casos de uso, hooks e portas (`PortaConversas`, `PortaSessao`). Importa só o domínio e o React.
  - `src/adaptadores`: cliente HTTP e tipos do OpenAPI; implementam as portas e convertem para o domínio.
  - `src/ui`: `componentes` e `telas`. Importa aplicação e domínio, nunca adaptadores.
  - `src/main.tsx` é o único lugar que liga tudo.
- Componentizado: peça usada em duas telas ou mais vira componente; telas só montam componentes e chamam hooks. Componente visual recebe tudo por props. Variante em vez de cópia. Arquivo acima de umas 150 linhas é dividido.
- Cores, fontes, espaços e raios só como tokens em `src/ui/estilo.css`; o lint recusa cor hexadecimal em componentes e telas.
- Design system Artemis: tokens com nome pelo uso (`--cor-acao`, `--cor-texto`, `--espaco-3`, `--raio-cartao`), componentes com variantes e estados (normal, foco, desabilitado, carregando, erro), e um catálogo em `/catalogo`, só no desenvolvimento, que mostra tudo. Telas só usam o que está nele; peça nova entra primeiro no catálogo. Sem Storybook por enquanto.
- Nomes em português que dizem a intenção, um assunto por arquivo, teste ao lado do arquivo, sem código morto, sem `any`, sem comentário que repete o código. Nenhum arquivo gerado, de depuração ou sem uso no repo.
- Nenhum número, pessoa, vaga ou empresa inventados na tela, exceto o placeholder aprovado.
- WCAG 2.2 AA; `prefers-reduced-motion` respeitado.
- Responsivo, do celular para cima: 320, 375, 768, 1024 e 1440 px, em pé e deitado, sem rolagem lateral nem texto cortado, e com zoom de 200%.
  - Até 1023 px: barra no topo com o logo e navegação inferior flutuante como no protótipo (cartão branco arredondado; ícone sobre o nome; aba ativa com fundo vermelho `#a60c0b` e texto claro): Início, Oráculo, Rede, Academia, Mercado. Ela não cobre o campo de pergunta nem o fim da página. Nomes com 12 px ou mais (o protótipo usa 9) e contraste de 4,5:1; as abas em construção são anunciadas como "em breve". A partir de 1024 px: menu lateral.
  - Oráculo no celular: conversa em tela cheia; "Suas conversas" abre num painel; o campo fica visível com o teclado aberto (`dvh` e `safe-area`).
  - Alvos de toque de 44 px ou mais; campos com fonte de 16 px ou mais, para o iPhone não dar zoom.
- Logs e console sem e-mail, senha, token ou mensagem. Dados de teste só `@example.com`.
- Textos fixos (podem mudar por pedido da Amanda):
  - Entrar: título "Mire mais alto na sua carreira" e "Entre para conversar com a Artemis."
  - Oráculo: "Descubra quanto o mercado paga, conheça seus direitos e chegue mais preparada à sua próxima conversa."
  - Placeholder: "Ex.: sou analista de sistemas em SP e ganho R$ 7.500. Está justo?" Rótulo: "Mensagem para a Artemis".
  - Aviso: "Cuide da sua privacidade: não compartilhe nome completo, CPF, endereço ou outros dados que identifiquem você."
  - Espera: "Artemis está consultando as fontes. Pode levar até um minuto."
  - Ocupada: "A Artemis ainda está respondendo sua pergunta anterior. Espere um pouco e envie de novo."

## Review Focus

1. **Duplo clique ou Enter repetido em Enviar:** um pedido só (Task 5).
2. **Rede cai depois de enviar:** a tela relê a conversa e não duplica a pergunta (Task 5).
3. **Trocar de conversa ou de conta durante a espera:** a resposta não aparece no lugar errado (Tasks 4 e 5).
4. **Outro site tenta apagar a conta com o cookie dela:** 403, nada apagado (Task 1).
5. **Sessão vence no meio de um texto:** o texto volta só para a mesma conta (Task 5).

---

### Task 1 (backend): sessão em cookie

**Files:** Modify: `artemis_backend/config.py`, `adapters/rotas_auth.py`, `adapters/rotas_conta.py`, `main.py`, `.env.example`, `README.md`. Create: `adapters/sessao.py`. Test: `tests/test_sessao.py`.

**Interfaces:**
- Produces: `Config.origem: str` (`ARTEMIS_ORIGEM`, obrigatória) e `Config.cookie_seguro: bool` (`ARTEMIS_COOKIE_SEGURO`, padrão `true`; `false` só se a origem for `http://localhost:*` ou `http://127.0.0.1:*`, senão não sobe); `POST /v1/auth/sair` → 204; `GET /v1/conta` → `{"id", "email"}`; `usuaria_atual` aceita cabeçalho ou cookie.

- [ ] **Step 1: testes que falham**

| Teste | Resultado |
|---|---|
| `test_login_grava_cookie_com_os_atributos` | os cinco atributos e `Max-Age=3600`; corpo igual ao de hoje |
| `test_cookie_abre_as_rotas` | 200 em `GET /v1/conta` e `/v1/conversas` |
| `test_post_e_delete_com_cookie_exigem_origin` (sem, `null`, outro site, subdomínio, outra porta) | 403 nas cinco; nada muda |
| `test_login_e_cadastro_com_origin_de_outro_site` | 403 e sem cookie; sem `Origin`, continuam funcionando |
| `test_authorization_tem_prioridade_e_dispensa_origin` | vale o cabeçalho; inválido dá 401 mesmo com cookie bom |
| `test_sair_e_excluir_conta_apagam_o_cookie` | 204 e `Max-Age=0`; sair sem sessão também é 204 |
| `test_cookie_vencido_ou_adulterado` | 401 |
| `test_respostas_v1_nao_ficam_em_cache` | `Cache-Control: no-store` |
| `test_cookie_inseguro_so_em_localhost` | `ValueError` fora dele |

- [ ] **Step 2: rodar** `uv run pytest -q tests/test_sessao.py` → FAIL.
- [ ] **Step 3: implementar.** A checagem de `Origin` é uma dependência única usada por `usuaria_atual`; a de login e cadastro só compara quando o cabeçalho existe.
- [ ] **Step 4: rodar** `uv run pytest -q && uv run ruff check . && uv run ruff format --check .` → passa.
- [ ] **Step 5: commit** `feat: sessão em cookie com proteção contra outros sites`.

### Task 2 (backend): API para o frontend

**Files:** Modify: `adapters/rotas_conversas.py`, `adapters/repositorio_conversas.py`, `application/portas.py`, `application/conversas.py`, `application/perguntar.py`, `domain/conversa.py`, `adapters/rotas_auth.py`, `README.md`. Create: `ferramentas/{agentes_simulados,exportar_openapi}.py`, `contratos/openapi.json`. Test: `tests/test_api_do_frontend.py`, `tests/test_agentes_simulados.py`.

**Interfaces:**
- Produces: `DELETE /v1/conversas` → 204; `GET /v1/conversas?limite=50&cursor=` → `{"itens", "proximo"}`; 409 `{"detail", "codigo": "ocupada"|"expirada"}`; `RespostaExpirada` (domínio); `python -m ferramentas.agentes_simulados --porta 8001` (só 127.0.0.1, exige o token de serviço); `contratos/openapi.json`.

- [ ] **Step 1: testes que falham**

| Teste | Resultado |
|---|---|
| `test_apagar_todas_so_as_da_usuaria` | 204; as da outra intactas; repetir dá 204 |
| `test_apagar_todas_durante_uma_pergunta` | a pergunta recebe 404 e nada é recriado |
| `test_paginas_sem_repetir_nem_pular` (120 conversas, datas empatadas) | 50, 50, 20 e `proximo: null` |
| `test_limite_e_cursor_invalidos` (0, 101, cursor adulterado) | 422 sem eco |
| `test_cursor_de_outra_usuaria_nao_vaza` | só conversas da dona do token |
| `test_409_ocupada_e_expirada` | os dois códigos; em "expirada" a pergunta está no histórico |
| `test_openapi_salvo_esta_atualizado` | igual ao gerado; 401, 404, 409, 422 e 503 documentados |
| `test_simulador_segue_o_contrato` | valida no schema v1; texto começa com "[SIMULADO]"; sem token, 401 |
| `test_simulador_modos` (`#lento`, `#erro`, `#bloqueada`, `#escopo` na pergunta) | 5 s; 500; flags certas |

- [ ] **Step 2: rodar** → FAIL. **Step 3: implementar.** Cursor: base64url de `atualizada_em`, `criada_em` e `id`, na ordem da lista; a consulta sempre filtra `usuaria_id`. O simulador usa só a biblioteca padrão.
- [ ] **Step 4: rodar** a suíte → passa. **Step 5: commit** `feat: lista paginada, apagar todas, 409 com motivo e agentes simulados`.

### Task 3 (frontend): scaffold, CI e design system

**Files:** Create: `package.json`, `package-lock.json`, `.nvmrc`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `index.html`, `.gitignore`, `.github/workflows/ci.yml`, `AGENTS.md`, `contratos/openapi.json`, `src/main.tsx`, `src/ui/{App.tsx,estilo.css}`, `src/adaptadores/api/tipos.gen.ts`, `src/ui/componentes/{Marca,Botao,Campo,Cartao,Aviso,MenuLateral,NavegacaoInferior,Estrutura,TituloDeSecao,Icone}.tsx`, `src/ui/telas/EmBreve.tsx`, `src/ui/catalogo/Catalogo.tsx`, `docs/design-system.md`, `public/marca/*`. Modify: `README.md`. Test: `src/ui/componentes/*.test.tsx`, `src/ui/contraste.test.ts`.

**Interfaces:**
- Consumes: `contratos/openapi.json` da Task 2.
- Produces: `<Estrutura>` (menu, cabeçalho e conteúdo), os componentes acima, `npm run dev|lint|tipos|tipos:conferir|test|build`; proxy de `/api` (sem o prefixo) para `ARTEMIS_API_URL` (padrão `http://127.0.0.1:8000`), só no Vite.

- [ ] **Step 1: testes que falham:** `menu mostra as cinco abas e marca quatro como em breve`; `aba em breve leva ao aviso e ao botão do Oráculo`; `todos os pares de texto e fundo da paleta passam de 4,5:1`; `axe sem violação na Estrutura`; `navegação inferior até 1023 px e menu lateral a partir de 1024 px, nunca os dois`; `menu funciona por teclado`; `o catálogo mostra todo componente de src/ui/componentes` (falha se faltar um); `o catálogo não entra no build de produção`; `lint reprova import para fora da camada e cor hexadecimal` (com arquivos de exemplo).
- [ ] **Step 2: rodar** `npm test -- --run` → FAIL. **Step 3: implementar** com os textos e a estrutura do canvas aprovado. Logo: PNG do `artemishub_docs` reduzido. CI: título do PR, gitleaks, sem skills locais, `npm ci`, lint, tipos, `tipos:conferir`, testes e build.
- [ ] **Step 4: rodar** `npm run lint && npm run tipos:conferir && npm test -- --run && npm run build` → passa. **Step 5: commit** `feat: scaffold do frontend com visual e CI`.

### Task 4 (frontend): conta e sessão

**Files:** Create: `src/adaptadores/api/cliente.ts`, `src/aplicacao/erros.ts`, `src/aplicacao/sessao/Sessao.tsx`, `src/ui/telas/{Entrar,CriarConta,Privacidade,Inicio}.tsx`. Test: ao lado de cada um.

**Interfaces:**
- Produces: `api.<rota>()` tipado, com `AbortSignal` e `ErroApi(status, codigo?, rede)`; `useSessao(): { usuaria: {id, nome, email} | null, carregando, entrar, criarConta, sair, expirou }`; rotas protegidas.

- [ ] **Step 1: testes que falham**

| Teste | Resultado |
|---|---|
| `abre logada quando GET /v1/conta responde 200` | vai ao Início, sem piscar o login |
| `sem sessão vai para /entrar e volta à rota pedida` | só rotas internas; `//outro.site` é ignorado |
| `login errado mostra erro único e foca no aviso` | texto "E-mail ou senha incorretos." |
| `criar conta exige o aceite, que começa desmarcado` | sem ele, não envia; uma linha só, com o link |
| `aviso de privacidade é público e mostra o texto da API` | falha de rede oferece tentar de novo |
| `abrir o aviso e voltar mantém o cadastro` | e-mail preservado; a senha só na memória |
| `nome obrigatório: vazio, só espaços e 41 caracteres` | mensagem clara; rótulo "Como você quer ser chamada?" |
| `Início saúda pelo nome conforme a hora` (5h às 11h59 "Bom dia", 12h às 17h59 "Boa tarde", senão "Boa noite") | título "Qual é o seu próximo alvo hoje?" e botão que leva ao Oráculo; sem cartão nem data; aba Início deixa de ser "em breve", e sobram três |
| `criar conta entra sozinha`; `e-mail repetido`; `senha de 7 caracteres` | mensagens claras, sem apagar o e-mail |
| `duplo envio faz um pedido` | um |
| `sair apaga tudo da memória e ignora respostas atrasadas` | nada da conta anterior na tela seguinte |
| `falha de rede não desloga` | mostra tentar de novo |
| `login sem rede e sem conferência` (frontend#12) | fica em Entrar com o e-mail e o erro; não afirma que está deslogada; "Verificar de novo" |
| `sem resposta e o cookie é de outro e-mail` (frontend#12) | não abre a conta nem diz de quem é; "Verificar de novo" abre |
| `API volta a responder com a dúvida pendente` (frontend#12) | o aviso deixa de culpar a conexão; o verificar continua |
| `token do corpo do login não é guardado` | ausente dos storages e do estado |

- [ ] **Step 2: rodar** → FAIL. **Step 3: implementar.** **Step 4: rodar** tudo → passa. **Step 5: commit** `feat: entrar, criar conta e sessão`.

### Task 5 (frontend): Oráculo de Carreira

**Files:** Create: `src/ui/telas/Oraculo.tsx`, `src/aplicacao/oraculo/{useConversas,useConversa}.ts`, `src/ui/componentes/{Mensagem,CampoDePergunta,ListaDeConversas}.tsx`. Test: ao lado.

**Interfaces:**
- Consumes: `PortaConversas`, `useSessao`. Produces: rotas `/oraculo` e `/oraculo/:id`.

**Escopo (decisão da Amanda, frontend#14):** apagar uma conversa, todas ou a conta não entra aqui; passou para a Task 6. A linha `apagar conversa pede confirmação e foca no lugar certo` (404 conta como apagada) foi para lá.

**Como ficou:** as várias abas foram tratadas só no frontend (conferência da conta antes de gravar e depois de ler; sem mudança no backend). O visual segue o desenho aprovado, com os ajustes registrados na spec.

**Várias abas (pendência vinda da Task 4):** o cookie é um só para todas as abas, então uma aba antiga pode agir com a conta que outra aba abriu. Na Task 4 só a troca de nome foi protegida, e só no frontend: lê `GET /v1/conta` antes do `PATCH` e não envia se o id mudou; sobra a brecha entre a leitura e o envio, em que a tela avisa que pode ter gravado. Tratar aqui o restante: Sair, as rotas de conversas e a tela que continua mostrando a conta anterior. Opção a avaliar no backend: receber a conta esperada e recusar a operação quando o cookie for de outra, o que fecha a brecha.

- [ ] **Step 1: testes que falham**

| Teste | Resultado |
|---|---|
| `primeiro envio cria a conversa e depois pergunta` | um POST de cada; se a pergunta falhar, o texto fica no campo |
| `Enter envia, Shift+Enter quebra linha, duplo envio é um só` | um pedido; composição de acento (IME) não envia |
| `mostra pensando e bloqueia só a conversa em espera` | outras conversas abrem |
| `trocar de conversa durante a espera` | resposta só na conversa de origem |
| `409 ocupada` e `409 expirada` | texto fica no campo; relê a conversa |
| `rede cai depois de enviar` e `prazo de 75 s` | relê; se a pergunta está gravada, não oferece reenviar |
| `pergunta sem resposta no histórico` | aviso "sem resposta" |
| `sessão vence com texto digitado` | texto volta só para o mesmo id |
| `texto com HTML, script, markdown e javascript:` | literal para a usuária; na resposta, Markdown formatado (frontend#18) e HTML literal; só `https` vira link |
| `1.000 caracteres e contador` | 1.001 não envia |
| `carregar mais conversas` | sem repetir |
| `painel de conversas no celular abre, fecha com Esc e ao escolher, e devolve o foco` | conversa escolhida aparece |
| `cabeçalho do chat` | "Artemis · Conselho de carreira", sem botões de modo |
| `nova mensagem é anunciada e axe passa` | `aria-live` |

- [ ] **Step 2: rodar** → FAIL. **Step 3: implementar.** **Step 4: rodar** tudo → passa. **Step 5: commit** `feat: Oráculo de Carreira com histórico`.

### Task 6 (frontend): minha conta

**Antecipado para o PR 2, dentro da Task 4 (decisão da Amanda em 26/11):** `AtalhoDaConta` (avatar com as iniciais), rota `/conta` com o nome em leitura e a edição pelo lápis (`PATCH /v1/conta`), o e-mail só para leitura e o botão Sair. Ficam aqui: apagar todas e apagar a conta.

**Veio da Task 5:** apagar uma conversa, com confirmação e foco no lugar certo; 404 conta como apagada. O botão e a confirmação do desenho do Oráculo seguem pendentes de decisão.

**Files:** Create: `src/ui/telas/Conta.tsx`, `src/ui/componentes/Confirmacao.tsx`. Test: ao lado.

- [ ] **Step 1: testes que falham:** `avatar com as iniciais do nome no menu lateral e no topo do celular leva a Minha conta`; `trocar o nome` (mesmas regras do cadastro); `sair`; `apagar todas pede confirmação e limpa a lista`; `apagar conta só com APAGAR digitado, avisa sobre Langfuse e Gemini e volta ao login`; `erro não finge sucesso`; `foco volta ao botão ao cancelar`; `axe passa`.
- [ ] **Step 2: rodar** → FAIL. **Step 3: implementar** com os textos do canvas. **Step 4: rodar** tudo → passa. **Step 5: commit** `feat: minha conta`.

### Task 7: jornada completa e documentação

**Files:** Create: `e2e/jornada.spec.ts`, `playwright.config.ts`. Modify: `.github/workflows/ci.yml`, `README.md`, `AGENTS.md`. Outro repo: `artemishub_docs/docs/arquitetura/{index,backend}.md` e uma página do frontend, com issue própria.

- [ ] **Step 1: teste que falha:** duas usuárias, em contextos separados: criar conta, recarregar logada, perguntar, reabrir, apagar conversa, apagar todas, apagar conta. A segunda não vê nada da primeira. Agentes com `#erro` e `#lento`. Nos três motores (Chromium, Firefox e WebKit) e nas cinco larguras: sem rolagem lateral, campo e Enviar visíveis, alvos de 44 px. Com mensagens longas, palavra sem espaço e celular deitado. Imagens de cada tela nas cinco larguras, anexadas ao QA.
- [ ] **Step 2: rodar** → FAIL. **Step 3: CI** com Postgres, backend fixado por commit e agentes simulados; sem segredos reais.
- [ ] **Step 4: rodar** `npx playwright test` → passa; `mkdocs build --strict` → passa.
- [ ] **Step 5: commit** `test: jornada completa no navegador`.

## Markdown nas respostas (frontend#18, 01/12)

**Files:** Create: `src/dominio/{markdown,trechos,nomeDoLink}.ts`, `src/ui/componentes/{TextoFormatado,LinkExterno}.tsx`. Modify: `src/ui/componentes/Mensagem.tsx`, `src/dominio/links.ts`, catálogo e docs. Sem dependência nova: um leitor pequeno no domínio, montado com elementos do React.

- [x] **Step 1: testes que falham:** o formato real das respostas dos agentes; citações e endereços que não são `https` literais; HTML e imagem como texto; texto da usuária literal; listas e títulos com os elementos certos; entradas hostis (50 mil repetições) em menos de 1 s.
- [x] **Step 2: rodar** → FAIL. **Step 3: implementar**, com o corte da pontuação do endereço em tempo linear. **Step 4: rodar** tudo → passa.
- [x] **Step 5: commit** `fix: mostrar o Markdown das respostas no chat`.

## Fora deste plano

Agentes reais (agents#36), deploy (backend#6), limite de tentativas (backend#17) e texto final do consentimento (ADR de LGPD).
