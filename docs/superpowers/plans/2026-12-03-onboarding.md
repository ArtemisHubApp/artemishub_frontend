# Onboarding "Vamos te conhecer": plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** fluxo de boas-vindas, 6 perguntas, tela extra opcional e resumo, gravando no perfil do backend, com retomada pelo Início e edição em Minha conta, bom no celular, no navegador e no PWA.

**Architecture:** `dominio/perfil.ts` guarda perguntas, códigos e textos; `aplicacao/perfil` tem a porta, o `PerfilDaConta` (por conta, só memória) e o `useOnboarding`; `adaptadores/perfilHttp.ts` fala com `/v1/perfil` e `/v1/dados-de-impacto`. A rota `/boas-vindas` tem moldura própria; uma guarda dentro de `TelasComAbas` leva a ela uma vez.

**Tech Stack:** React 19, React Router 7, TypeScript, Tailwind 4, Vitest + Testing Library + axe, openapi-typescript.

**Spec:** `docs/superpowers/specs/2026-12-03-onboarding-design.md`. Contrato: `artemishub_backend/docs/superpowers/specs/2026-12-03-perfil-e-dados-de-impacto-design.md`. Issue: #23.

## Global Constraints

- Códigos da API exatamente como no desenho do backend; textos de pergunta, opção e "Por que perguntamos:" exatamente como no desenho do front (tabela "Fluxo") e no canvas.
- Só tokens de `estilo.css`; nenhuma cor nova. Tokens novos só de movimento: `--ease-saida: cubic-bezier(.16, 1, .3, 1)`, `--duracao-estado: 180ms`, `--duracao-elemento: 400ms`, `--duracao-flecha: 900ms`.
- Alvos de 44 px ou mais; fonte de 16 px nos campos; foco visível do design system.
- Nada em `localStorage`, `sessionStorage`, URL (além de `?pergunta=N&voltar=conta`), log ou console.
- Dados de impacto só na tela extra e no bloco de Minha conta; nunca no `PerfilDaConta`.
- Toda rota que lê ou grava dado da conta passa por `naSessao` (no cliente) e por `conferirConta` antes de gravar.
- Comandos: `npm run lint`, `npm run tipos:conferir`, `npm test -- --run`, `npm run build`.

## Review Focus

1. Duas abas: ela termina o onboarding numa e a outra ainda está no passo 3. Ao gravar na segunda, o backend mantém `concluido` (nunca regride) e a tela segue normal. Teste em Task 5.
2. `?pergunta=` hostil (`0`, `9`, `1e3`, `abc`, `3&pergunta=4`) e `voltar` diferente de `conta`: abre no passo 0 ou ignora `voltar`, sem erro. Teste em Task 1 e Task 5.
3. Toque duplo em "Continuar" no celular: só um `PUT` sai e só um avanço acontece (`useEnvioUnico`). Teste em Task 5.
4. Sessão vence no meio do fluxo (401 no `PUT`): vai para Entrar e, ao voltar, a guarda não redireciona de novo para `/boas-vindas` se o `GET` diz `dispensado`. Teste em Task 3.
5. Fonte ampliada a 200% no celular (rótulo de opção com duas ou três linhas): o círculo de marcação não encolhe e o texto quebra. Conferido no passo de verificação visual da Task 8.

---

### Task 1: domínio do perfil

**Files:**
- Create: `src/dominio/perfil.ts`
- Test: `src/dominio/perfil.test.ts`

**Interfaces:**
- Produces:
  - Tipos: `Situacao`, `Formacao`, `Area`, `Experiencia`, `Uf`, `Alvo`, `EstadoDoOnboarding = 'dispensado' | 'concluido'`, `FaixaDeIdade`, `CorOuRaca`, `Genero` (uniões de string com os códigos do backend).
  - `interface Perfil { situacao: Situacao[]; formacao: Formacao | null; areas: Area[]; cargo: string | null; experiencia: Experiencia | null; uf: Uf | null; alvo: Alvo | null; onboarding: EstadoDoOnboarding | null }` e `PERFIL_VAZIO`.
  - `interface DadosDeImpacto { faixaIdade: FaixaDeIdade | null; corRaca: CorOuRaca | null; genero: Genero | null }`.
  - `interface Opcao<T> { codigo: T; rotulo: string }`; `interface Pergunta { numero: 1|2|3|4|5|6; sobretitulo: string; titulo: string; dica: string; porque: string }` e `PERGUNTAS: readonly Pergunta[]`.
  - Listas de opções: `SITUACOES`, `FORMACOES`, `AREAS`, `EXPERIENCIAS`, `UFS` (27 + `{ codigo: 'EX', rotulo: 'Moro fora do Brasil' }`), `ALVOS` (com `descricao` e `mensagem`), `FAIXAS_DE_IDADE`, `CORES_OU_RACAS`, `GENEROS`, `OCUPACOES` (cerca de 30 ocupações comuns em STEM, no feminino, como o canvas).
  - `MAXIMO_DE_AREAS = 3`; `TAMANHO_DO_CARGO = 80`.
  - `respondida(perfil: Perfil, numero: number): boolean`, `faltam(perfil: Perfil): number`, `primeiraSemResposta(perfil: Perfil): number | null` (1 a 6; null com tudo respondido), `sugerirOcupacoes(texto: string): string[]` (até 4, sem diferenciar maiúsculas e acentos, só com 2+ letras, sem a igual ao texto), `lerPedidoDeAlteracao(busca: string): { pergunta: number | null; voltarParaConta: boolean }` (aceita só `1`..`7` inteiros na primeira ocorrência de `pergunta`; `voltar` só vale `conta`), `rotuloDe(perfil: Perfil, numero: number): string | null` (texto da resposta para o resumo e Minha conta: várias separadas por ", "; área e cargo com " · ").

- [ ] **Step 1: testes que falham**

```ts
it('falta tudo num perfil vazio', () => {
  expect(faltam(PERFIL_VAZIO)).toBe(6);
  expect(primeiraSemResposta(PERFIL_VAZIO)).toBe(1);
});
it('área conta como respondida só com cargo', () => {
  expect(respondida({ ...PERFIL_VAZIO, cargo: 'Analista de dados' }, 3)).toBe(true);
});
it('com tudo respondido, não há primeira sem resposta', () => {
  expect(primeiraSemResposta(CHEIO)).toBeNull();
});
it.each([
  ['?pergunta=3&voltar=conta', { pergunta: 3, voltarParaConta: true }],
  ['?pergunta=7', { pergunta: 7, voltarParaConta: false }],
  ['?pergunta=0', { pergunta: null, voltarParaConta: false }],
  ['?pergunta=9', { pergunta: null, voltarParaConta: false }],
  ['?pergunta=1e3', { pergunta: null, voltarParaConta: false }],
  ['?pergunta=abc&voltar=https://x.example.com', { pergunta: null, voltarParaConta: false }],
  ['?pergunta=3&pergunta=4', { pergunta: 3, voltarParaConta: false }],
])('lê %s', (busca, esperado) => expect(lerPedidoDeAlteracao(busca)).toEqual(esperado));
it('sugere ocupações sem acento nem caixa', () => {
  expect(sugerirOcupacoes('ANALI')).toContain('Analista de dados');
  expect(sugerirOcupacoes('a')).toEqual([]);
  expect(sugerirOcupacoes('analista de dados')).not.toContain('Analista de dados');
  expect(sugerirOcupacoes('x'.repeat(10_000))).toEqual([]);
});
it('os textos das perguntas são os do desenho', () => {
  expect(PERGUNTAS[1].porque).toBe('Muitos editais de bolsa, estágio e programa exigem um nível de formação.');
  expect(PERGUNTAS.map((p) => p.titulo)).toEqual([
    'O que você está fazendo hoje?', 'Qual é a sua formação?',
    'Em que parte de STEM você está, ou quer estar?', 'Há quanto tempo você trabalha na área?',
    'Em que estado você mora?', 'Qual é o seu alvo agora?',
  ]);
});
```

- [ ] **Step 2:** `npm test -- --run src/dominio/perfil.test.ts` → falha (módulo não existe).
- [ ] **Step 3:** implementar `src/dominio/perfil.ts` (sem React, sem `fetch`: o lint reprova). Textos do "porque" e das dicas copiados do canvas (`project/Onboarding.dc.html`, método `perguntas()`), com a dica da área "Até três. Desmarque uma para trocar." quando cheia (`dicaDaArea(perfil)`).
- [ ] **Step 4:** rodar → PASS.
- [ ] **Step 5: commit** — `feat: perguntas e códigos do perfil (#23)`.

### Task 2: contrato, cliente e porta

**Files:**
- Modify: `contratos/openapi.json` (cópia do backend#42), `src/adaptadores/api/tipos.gen.ts` (`npm run tipos`), `src/adaptadores/api/cliente.ts`, `src/testes/servidorFalso.ts`, `src/testes/montar.tsx`, `src/main.tsx`
- Create: `src/aplicacao/perfil/PortaPerfil.ts`, `src/adaptadores/perfilHttp.ts`, `src/testes/perfil.ts`
- Test: `src/adaptadores/perfilHttp.test.ts`

**Interfaces:**
- Consumes: tipos de Task 1.
- Produces:
  - `PortaPerfil { obter(): Promise<Perfil>; salvar(perfil: Perfil): Promise<Perfil>; apagar(): Promise<void>; obterImpacto(): Promise<ImpactoGuardado>; compartilharImpacto(dados: DadosDeImpacto, versao: string): Promise<ImpactoGuardado>; apagarImpacto(): Promise<void> }`, com `ImpactoGuardado { compartilhado: boolean; dados: DadosDeImpacto; consentiuEm: string | null; consentimento: { versao: string; texto: string } }`, e `class ConsentimentoDesatualizado extends Error` (em `aplicacao/erros.ts`).
  - `criarPerfilHttp(api = criarApi()): PortaPerfil`.
  - Cliente: `perfil()`, `salvarPerfil(corpo)`, `apagarPerfil()`, `dadosDeImpacto()`, `salvarDadosDeImpacto(corpo)`, `apagarDadosDeImpacto()`, todos por `naSessao`.
  - Testes: `PERFIL_RESOLVIDO` (`onboarding: 'concluido'`, resto vazio), `PERFIL_NOVO` (`onboarding: null`), `CHEIO`, `IMPACTO_VAZIO`, `VER_PERFIL = 'GET /v1/perfil'`, `SALVAR_PERFIL = 'PUT /v1/perfil'`, `APAGAR_PERFIL`, `VER_IMPACTO`, `SALVAR_IMPACTO`, `APAGAR_IMPACTO` em `src/testes/perfil.ts`. O `servidorFalso` passa a responder `GET /v1/perfil` com `PERFIL_RESOLVIDO` por padrão (como faz com o currículo), para as telas antigas não mudarem.

- [ ] **Step 1: testes que falham** (com `servidorFalso`)
  - `obter` converte `faixa_idade`/`cor_raca` em `faixaIdade`/`corRaca` e o perfil vem igual ao corpo.
  - `salvar` manda o perfil inteiro em `PUT /v1/perfil` (confira `servidor.pedidos` com o corpo exato em snake_case).
  - `compartilharImpacto` com 409 `codigo: 'consentimento_desatualizado'` rejeita com `ConsentimentoDesatualizado`; outro 409 rejeita com `ErroApi`.
  - `apagar` e `apagarImpacto` usam `DELETE` sem corpo.
- [ ] **Step 2:** rodar → falha.
- [ ] **Step 3:** copiar `contratos/openapi.json` do branch do backend#42, `npm run tipos`, implementar cliente, porta e adaptador. Ligar em `main.tsx` e `montar.tsx`: `<PerfilProvider porta={criarPerfilHttp(api)}>` dentro do `SessaoProvider` (o provider é criado na Task 3; aqui só exporte a porta e deixe o `main.tsx` para a Task 3 se preferir um commit verde).
- [ ] **Step 4:** `npm test -- --run src/adaptadores && npm run tipos:conferir` → PASS.
- [ ] **Step 5: commit** — `feat: cliente do perfil e dos dados de impacto (#23)`.

### Task 3: perfil da conta e a guarda do onboarding

**Files:**
- Create: `src/aplicacao/perfil/PerfilProvider.tsx` (porta no contexto, como o `OraculoProvider`), `src/aplicacao/perfil/PerfilDaConta.tsx`, `src/ui/navegacao/ComOnboardingResolvido.tsx`
- Modify: `src/ui/App.tsx` (rota `/boas-vindas` provisória com um `h1` "Boas-vindas", guarda dentro de `TelasComAbas`, `PerfilDaConta` em volta), `src/ui/navegacao/caminhos.ts` (`CAMINHO_DO_ONBOARDING = '/boas-vindas'`), `src/ui/navegacao/guardas.tsx` (`SoSemSessao` navega ao `voltarPara` com `state: { vindoDoLogin: true }`), `src/main.tsx`, `src/testes/montar.tsx`
- Test: `src/ui/telas/Onboarding.guarda.test.tsx`

**Interfaces:**
- Consumes: `PortaPerfil` (Task 2), `useSessao().conferirConta`.
- Produces:
  - `PerfilDaConta({ conta, children })` e `usePerfilDaConta(): { estado: { carga: 'carregando' } | { carga: 'falha' } | { carga: 'pronta'; perfil: Perfil }; jaOferecido: boolean; marcarOferecido(): void; salvar(perfil: Perfil): Promise<Perfil>; apagar(): Promise<void>; recarregar(): Promise<void> }`. `salvar` confere a conta antes e atualiza o estado com a resposta. `jaOferecido` é só memória.
  - `ComOnboardingResolvido`: com `carga: 'pronta'`, `perfil.onboarding === null` e `!jaOferecido`, chama `marcarOferecido()` e devolve `<Navigate to={CAMINHO_DO_ONBOARDING} replace />`; em qualquer outro caso, `<Outlet />` (carregando e falha **não** seguram a tela).

- [ ] **Step 1: testes que falham**

```ts
it('primeiro acesso leva às boas-vindas', async () => {
  servidorFalso({ 'GET /v1/conta': conta(), 'GET /v1/conversas': pagina([]), [VER_PERFIL]: responder(200, PERFIL_NOVO) });
  montar('/alvos');
  expect(await screen.findByRole('heading', { level: 1, name: /Oi, Juliana/ })).toBeTruthy();
});
it('com o onboarding resolvido, fica no Início', ...);          // PERFIL_RESOLVIDO e também 'dispensado'
it('falha ao ler o perfil não bloqueia o app', ...);            // 503: Início aparece, sem redirecionar
it('redireciona uma vez só por sessão, mesmo se gravar falhar', ...); // PERFIL_NOVO; vai, clica "Agora não" com PUT 503, volta ao Início e navega para /oraculo: fica no Oráculo
it('quem pediu um destino no login chega nele', ...);           // estado voltarPara '/conta' com PERFIL_NOVO: chega a /conta
it('sessão vencida no meio: ao entrar de novo, dispensado não redireciona', ...);
```

- [ ] **Step 2:** rodar → falha.
- [ ] **Step 3:** implementar. A leitura usa o padrão `versao` de `useMeuCurriculo` (descarta resposta velha). Para o destino do login: `SoSemSessao` já navega ao `voltarPara`; a guarda só redireciona se a tela atual não veio de um `voltarPara` (`useLocation().state?.vindoDoLogin`, que `SoSemSessao` passa ao navegar). Depois do teste da Task 5 passar, a rota provisória dá lugar à tela de verdade.
- [ ] **Step 4:** rodar este arquivo e a suíte inteira (`npm test -- --run`): as telas antigas seguem verdes pelo padrão do `servidorFalso`.
- [ ] **Step 5: commit** — `feat: primeiro acesso leva ao onboarding uma vez (#23)`.

### Task 4: peças visuais e tokens de movimento

**Files:**
- Modify: `src/ui/estilo.css` (4 tokens de movimento no `@theme`; `@utility rodape-do-onboarding`, como `rodape-do-chat`, com `env(safe-area-inset-bottom)`; `@keyframes` `entrar` e `anel`)
- Create: `src/ui/componentes/Opcoes.tsx`, `src/ui/componentes/BarraDaFlecha.tsx`, `src/ui/onboarding/CartaoDeAlvo.tsx`, `src/ui/onboarding/PorQuePerguntamos.tsx`, `src/ui/onboarding/EstruturaDoOnboarding.tsx`
- Modify: `src/ui/catalogo/exemplosBasicos.tsx` (`Opcoes`, `BarraDaFlecha`)
- Test: `src/ui/componentes/Opcoes.test.tsx`, `src/ui/componentes/BarraDaFlecha.test.tsx`

**Interfaces:**
- Produces:
  - `Opcoes<T extends string>({ legenda, dica, opcoes: readonly Opcao<T>[], selecionadas: readonly T[], multipla: boolean, maximo?: number, nome: string, aoMudar(selecionadas: T[]): void, formato?: 'lista' | 'pilulas' })`: `<fieldset>` com `<legend>` visível; `radio` se `!multipla`, `checkbox` se `multipla`; com `maximo` atingido, as não marcadas ficam `disabled`; rótulo com o círculo desenhado (vazio, ou vermelho com visto quando marcado), mínimo de 56 px na `lista` e 44 px nas `pilulas`. Clicar de novo num rádio marcado não desmarca (é rádio); para limpar, "Pular esta pergunta".
  - `BarraDaFlecha({ atual: number, total: number, acertou: boolean })`: texto visível "Pergunta {atual} de {total}" (ou "Extra, opcional" se `atual > total`), barra e flecha com `aria-hidden`, largura `feitas/total` com transição `--duracao-flecha` e `--ease-saida`; `acertou` enche o centro do alvo e mostra o anel.
  - `CartaoDeAlvo`: a lista de `ALVOS` como rádios grandes (numeral romano decorativo, título em `font-titulo`, descrição); marcado vira `bg-marca` com `text-texto-sobre-acao`.
  - `PorQuePerguntamos({ texto })`: "**Por que perguntamos:** {texto}".
  - `EstruturaDoOnboarding({ aoTerminarDepois?: () => void, children })`: `main` com `px-seguro`, marca pequena e, quando há `aoTerminarDepois`, o link-botão "Terminar depois" (44 px).

- [ ] **Step 1: testes que falham**
  - `Opcoes` múltipla: marcar três desabilita as outras; desmarcar uma reabilita; `aoMudar` recebe a lista na ordem das opções.
  - `Opcoes` única: setas do teclado movem a escolha (comportamento nativo do rádio); `legend` é o nome acessível do grupo.
  - `BarraDaFlecha`: o texto "Pergunta 2 de 6" é lido; a barra tem `aria-hidden="true"`; com `acertou`, aparece o anel (por `data-acertou`).
  - `axe` sem violações nos dois.
- [ ] **Step 2:** rodar → falha.
- [ ] **Step 3:** implementar só com classes do Tailwind sobre os tokens (o lint reprova cor literal). Entrada do passo: classe com `animate-[entrar_var(--duracao-elemento)_var(--ease-saida)_both]` no grupo, nunca opção por opção.
- [ ] **Step 4:** rodar estes testes e `src/ui/catalogo/Catalogo.test.tsx`, `src/ui/estilo.test.ts`, `src/ui/contraste.test.ts` → PASS (o par `texto-sobre-acao` sobre `marca` já existe; confira, e acrescente se faltar).
- [ ] **Step 5: commit** — `feat: opções, flecha de progresso e peças do onboarding (#23)`.

### Task 5: tela do onboarding (passos 0 a 6 e resumo)

**Files:**
- Create: `src/aplicacao/perfil/useOnboarding.ts`, `src/ui/telas/Onboarding.tsx`, `src/ui/onboarding/PassoDaPergunta.tsx`, `src/ui/onboarding/BoasVindas.tsx`, `src/ui/onboarding/Resumo.tsx`
- Modify: `src/ui/App.tsx` (rota `/boas-vindas` com a tela real, fora de `TelasComAbas`, dentro de `SoComSessao` e de `PerfilDaConta`), título "Boas-vindas" e, nos passos, "Pergunta N de 6" em `useTrocaDeTela`
- Test: `src/ui/telas/Onboarding.fluxo.test.tsx`, `src/ui/telas/Onboarding.falhas.test.tsx`

**Interfaces:**
- Consumes: Task 1, Task 3 (`usePerfilDaConta`), Task 4; `useEnvioUnico` (`src/aplicacao/useEnvioUnico.ts`).
- Produces: `useOnboarding(inicio: { pergunta: number | null; voltarParaConta: boolean })` → `{ passo: number /* 0..8 */; rascunho: Perfil; mudar(parcial: Partial<Perfil>): void; continuar(): Promise<void>; pular(): void; voltar(): void; irPara(passo: number): void; terminarDepois(): Promise<void>; concluir(): Promise<void>; revisando: boolean; enviando: boolean; falha: unknown | null }`. Abertura: com `pergunta`, abre nela; sem, abre em 0 se `onboarding === null`, senão na `primeiraSemResposta` (ou 8). Ao montar com `onboarding === null`, grava `dispensado` (sem bloquear a tela; falha ignorada, `jaOferecido` já evita repetir).

- [ ] **Step 1: testes que falham** (com `servidorFalso` e `userEvent`)
  - "Começar" mostra a pergunta 1; o foco vai para o `h1` "O que você está fazendo hoje?"; o título da página é "Pergunta 1 de 6 · Artemis".
  - Marcar "Estudo" e "Continuar" envia `PUT /v1/perfil` com `situacao: ['estudo']` e só depois mostra a pergunta 2; com o `PUT` adiado (`adiado()`), a pergunta 1 continua na tela e o botão mostra carregando.
  - Toque duplo em "Continuar": um `PUT` só (`servidor.quantos(SALVAR_PERFIL) === 1`).
  - Sem resposta, o botão diz "Pular esta pergunta" e avança sem `PUT`.
  - Área: a quarta caixa fica desabilitada; digitar "anali" mostra "Analista de dados" como sugestão; tocar nela preenche o campo.
  - Estado: o `select` tem 28 opções além do "Escolha o estado".
  - Alvo: escolher "Ganhar o que eu valho" anuncia "Alvo definido. O início vai abrir com o seu lugar no mercado."; "Quase lá" leva ao passo 7 (testado na Task 6; aqui, com o passo 7 provisório "Pular esta parte", chega ao resumo).
  - Resumo: "Seu ponto de partida, Juliana."; "Alterar" na Formação abre a pergunta 2 com "Salvar e voltar ao resumo"; "Ir para Meus Alvos" grava `onboarding: 'concluido'` e leva a `/alvos`.
  - "Terminar depois" no passo 3 grava `dispensado` e leva a `/alvos`; abrir `/boas-vindas` de novo abre na primeira sem resposta, com as respostas marcadas.
  - `?pergunta=2&voltar=conta`: mostra só a pergunta 2; salvar volta a `/conta`; "Voltar" também volta a `/conta`.
  - Outra aba concluiu: `PUT` responde `onboarding: 'concluido'` no passo 3; a tela segue para o passo 4 sem erro.
  - Em Falhas: `PUT` 503 mantém a resposta marcada, mostra o `Aviso` de erro e "Tentar de novo"; 401 vai para Entrar; conta trocada mostra o aviso de conta trocada e descarta o rascunho.
  - `axe` sem violações nos passos 0, 1, 3, 5, 6 e 8.
- [ ] **Step 2:** rodar → falha.
- [ ] **Step 3:** implementar. Layout: uma coluna abaixo de `lg`, duas colunas (`lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)]`) a partir de `lg`; número da pergunta `text-7xl lg:text-[11rem]` em `text-destaque` com `aria-hidden`; rodapé com "Voltar" e o botão principal em `rodape-do-onboarding`. Texto das boas-vindas e do resumo exatamente como no canvas.
- [ ] **Step 4:** rodar os dois arquivos e a suíte inteira → PASS.
- [ ] **Step 5: commit** — `feat: tela do onboarding com perguntas e resumo (#23)`.

### Task 6: tela extra (dados de impacto)

**Files:**
- Create: `src/aplicacao/perfil/useDadosDeImpacto.ts`, `src/ui/onboarding/PassoExtra.tsx`
- Modify: `src/ui/telas/Onboarding.tsx` (passo 7), `src/ui/onboarding/Resumo.tsx` (linha "Estatísticas de impacto")
- Test: `src/ui/telas/Onboarding.extra.test.tsx`

**Interfaces:**
- Consumes: `PortaPerfil.obterImpacto/compartilharImpacto` (Task 2), `Opcoes` com `formato="pilulas"` (Task 4), `CaixaDeAceite` não serve (é para documento com link): use `<input type="checkbox">` com `<label>` no padrão do `CaixaDeAceite`.
- Produces: `useDadosDeImpacto()` → `{ estado: 'carregando' | 'falha' | { guardado: ImpactoGuardado }; rascunho: DadosDeImpacto; autorizou: boolean; mudar(...); autorizar(sim: boolean): void; compartilhar(): Promise<'ok' | 'texto-mudou'>; recarregar(): Promise<void> }`; estado local do passo, nunca no `PerfilDaConta`.

- [ ] **Step 1: testes que falham**
  - Abre com o texto da autorização vindo do `GET` (não do app) e com as respostas guardadas já marcadas.
  - "Compartilhar e continuar" desabilitado sem resposta ou sem autorização, com o texto "Para compartilhar, responda ao menos uma e marque a autorização." ligado por `aria-describedby`.
  - Compartilhar envia `PUT /v1/dados-de-impacto` com `consentimento_versao` do `GET` e vai ao resumo, que mostra "Compartilhadas".
  - 409 `consentimento_desatualizado`: relê, desmarca a autorização e avisa "O texto da autorização mudou. Leia de novo para compartilhar."
  - "Pular esta parte" não envia nada e o resumo mostra "Não compartilhadas" (ou "Compartilhadas", se já havia).
  - Nenhum pedido a `/v1/perfil` nem a `/v1/conversas` leva `cor_raca`, `genero` ou `faixa_idade` (varra `servidor.pedidos`).
  - `axe` sem violações.
- [ ] **Step 2–4:** falhar, implementar, passar (este arquivo e a suíte).
- [ ] **Step 5: commit** — `feat: tela extra opcional com consentimento próprio (#23)`.

### Task 7: Minha conta e o cartão do Início

**Files:**
- Create: `src/ui/onboarding/SeuPerfil.tsx`, `src/ui/onboarding/SeusDadosDeImpacto.tsx`, `src/ui/onboarding/CartaoDeRetomar.tsx`
- Modify: `src/ui/telas/Conta.tsx` (os dois blocos depois de "Perfil" e antes do currículo; o cartão atual "Perfil" vira "Sua conta"), `src/ui/telas/Inicio.tsx` (cartão)
- Test: `src/ui/telas/Conta.perfil.test.tsx`, `src/ui/telas/Inicio.test.tsx` (casos novos)

**Interfaces:**
- Consumes: `usePerfilDaConta` (Task 3), `useDadosDeImpacto` (Task 6), `rotuloDe`/`faltam` (Task 1), `Dado`, `Cartao`, `FalhaDeConexao`, `Botao`.

- [ ] **Step 1: testes que falham**
  - Seu perfil: uma linha por pergunta com a resposta ou "Você pulou"; "Alterar" de "Formação" navega para `/boas-vindas?pergunta=2&voltar=conta`.
  - "Apagar respostas" pede confirmação ("Apagar suas respostas? A Artemis volta a recomendar sem conhecer seu momento. Você pode responder de novo quando quiser.") e envia `DELETE /v1/perfil`; depois, todas as linhas dizem "Você pulou" e o Início não mostra o cartão.
  - Dados de impacto: "Compartilhados, sem seu nome, em 3 de dezembro de 2026." e "Apagar e retirar autorização" (confirmação, `DELETE /v1/dados-de-impacto`); sem dados: "Não compartilhados" e "Responder" (`/boas-vindas?pergunta=7&voltar=conta`).
  - Falha ao ler: `FalhaDeConexao` só no bloco, o resto da conta aparece.
  - Início: com `dispensado` e 4 respondidas, "Complete seu perfil · faltam 2 perguntas" leva a `/boas-vindas`; com `concluido`, ou com as 6 respondidas, não aparece; com falha ao ler o perfil, não aparece.
  - `axe` em Minha conta e no Início.
- [ ] **Step 2–4:** falhar, implementar, passar.
- [ ] **Step 5: commit** — `feat: perfil em Minha conta e retomada no Início (#23)`.

### Task 8: celular, PWA e docs

**Files:**
- Modify: `README.md`, `AGENTS.md`, `docs/design-system.md`

- [ ] **Step 1: verificação visual.** `npm run build && npx vite preview` com o backend simulado (ou rotas do `servidorFalso` num script de Playwright) e capturas a 320×640, 390×844 (em pé e deitado, 844×390), 1024×768 e 1440×900, com fonte a 200% (`page.addStyleTag({ content: 'html{font-size:200%}' })`) e com `reducedMotion: 'reduce'`, dos passos 0, 3, 6, 7 e 8. Conferir: nada corta nem rola de lado; o rodapé não cobre a última opção; o círculo de marcação não encolhe; com movimento reduzido, a flecha pula sem transição. Corrigir o que aparecer e anotar no PR.
- [ ] **Step 2:** `npm run build` e `testes/build.test.ts` → o `sw.js` segue sem nada de `/api`.
- [ ] **Step 3: docs.** README: o fluxo, a rota `/boas-vindas` e as rotas da API usadas. `AGENTS.md`: "Perfil (`aplicacao/perfil`): o `PerfilDaConta` guarda só o perfil (nunca os dados de impacto); a guarda `ComOnboardingResolvido` redireciona uma vez por sessão e nunca segura a tela; os dados de impacto só existem na tela extra e no bloco de Minha conta (`useDadosDeImpacto`), e um teste varre os pedidos para garantir que não vão a outra rota; o texto da autorização vem do backend." `design-system.md`: linhas de `Opcoes` e `BarraDaFlecha`, as peças de `src/ui/onboarding` e os tokens de movimento.
- [ ] **Step 4:** `npm run lint && npm run tipos:conferir && npm test -- --run && npm run build` → tudo verde.
- [ ] **Step 5: commit** — `docs: onboarding no README, AGENTS e design system (#23)`.
- [ ] **Step 6:** PR para `staging` depois do backend#42 mesclado: título `feat: onboarding para conhecer a usuária (web e PWA)`, `Closes #23`, citando o PR do backend e o do docs (#86), com as capturas da Step 1. Risco R3: duas revisoras.
