# Início com o alvo e o roadmap de carreira Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** O Início mostra o alvo do perfil, o roadmap de três etapas com o estado guardado no backend (RF-16), a escolha de alvo e os blocos de mercado e ponto de partida só com dado que existe.

**Architecture:** Regras puras em `dominio/plano.ts` e textos em `dominio/alvos.ts`; porta `PortaPlano` + `PlanoProvider` + `usePlano` (leitura, mudança otimista e reversão); adaptador `planoHttp.ts` sobre o cliente gerado; componentes em `ui/inicio/` compostos por `ui/telas/Inicio.tsx`.

**Tech Stack:** React 19, TypeScript, Tailwind 4, React Router, Vitest, Testing Library, axe.

**Spec:** `docs/superpowers/specs/2026-12-04-inicio-com-alvo-design.md`. Backend: artemishub_backend#46 (`docs/superpowers/plans/2026-12-04-etapas-do-plano.md` lá).

## Global Constraints

- Textos exatos da tabela "Títulos do roadmap e etapas" e da tabela da Rede da spec; sem cargo ou estado da usuária nas descrições.
- Estados `nao_iniciada`, `em_andamento`, `concluida`; etapa ausente = `nao_iniciada`.
- Estado de cada etapa em texto ("Concluído", "Em andamento"), nunca só cor; botões "Concluí: {título}" e "Desfazer: {título}".
- Cores só dos tokens de `estilo.css` (o `estilo.test` reprova hex fora deles).
- Prettier com aspas simples e largura 120; lint e `tsc` limpos.
- O `openapi.json` vem do backend#46; até ele estar na `staging`, a cópia vem da branch `feat/46-etapas-do-plano`.

## Review Focus

1. Dois cliques rápidos em "Concluí" de etapas diferentes, com o primeiro `PUT` falhando: só a etapa que falhou volta.
2. Perfil carregou e o plano falhou: falha de conexão com "Tentar de novo", nunca o roadmap todo como não iniciado.
3. Cargo no perfil sem nenhuma ocupação encontrada: o bloco de mercado some, sem esqueleto eterno.
4. Escolher alvo com o `PUT /v1/perfil` falhando: continua na escolha e anuncia o erro.
5. Sessão expirada (401) no `PUT` da etapa: o caminho das outras telas, sem aviso duplicado.
6. Rede lenta ou fora do ar: o Início carrega e mostra o convite, sem erro nem esqueleto eterno; o convite nunca diz que a Rede está vazia.

---

### Task 1: Domínio

**Files:** Create `src/dominio/plano.ts`, `src/dominio/plano.test.ts`, `src/dominio/alvos.ts`, `src/dominio/alvos.test.ts`.

**Interfaces — Produces:**
- `type EstadoDaEtapa = 'nao_iniciada' | 'em_andamento' | 'concluida'`; `type CodigoDeEtapa` (os 9 códigos); `interface EtapaGuardada { alvo: Alvo; etapa: CodigoDeEtapa; estado: EstadoDaEtapa }`.
- `ETAPAS: Record<Alvo, readonly CodigoDeEtapa[]>`; `estadosDoAlvo(alvo, guardadas): EstadoDaEtapa[]`; `etapaAtual(estados): number | null`; `contagem(estados): string`; `aoAbrir(e): EstadoDaEtapa`; `aoAlternar(e): EstadoDaEtapa`.
- `TEXTOS_DOS_ALVOS: Record<Alvo, { roadmap: string; frase: string; etapas: { titulo; descricao; acao; destino }[]; dica: { secao; titulo; texto?; link; destino }; rede: { tema: Tema; titulo; link; convite: string } }>` (`dica.secao`: "Salários & Mercado" no `valor`, "Oráculo de Carreira" nos outros; `rede.tema`: carreira, mentoria, trocas).

- [ ] **Step 1:** testes: `estadosDoAlvo('valor', [{alvo:'valor',etapa:'argumentos',estado:'concluida'}, {alvo:'oportunidade',etapa:'curriculo',estado:'concluida'}])` → `['nao_iniciada','concluida','nao_iniciada']`; `etapaAtual(['concluida','em_andamento','nao_iniciada'])` → 1, e `null` com as três concluídas; `contagem` → "1 de 3 etapas feitas" e "Tudo feito"; `aoAbrir` e `aoAlternar` nos três estados; `alvos.test`: três etapas por alvo, títulos do roadmap exatos, nenhuma descrição contém "Bahia" nem "Analista"; o tema da Rede é carreira, mentoria e trocas, os títulos e o convite são os da spec e nenhum convite diz "vazia".
- [ ] **Step 2:** `npx vitest run src/dominio/plano.test.ts src/dominio/alvos.test.ts` → FAIL.
- [ ] **Step 3:** implementar.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5:** commit `feat: regras e textos do roadmap do alvo`.

### Task 2: Porta, adaptador e hook

**Files:** Create `src/aplicacao/plano/PortaPlano.ts`, `PlanoProvider.tsx`, `usePlano.ts`, `src/adaptadores/planoHttp.ts`, `src/adaptadores/planoHttp.test.ts`, `src/testes/plano.ts`. Modify `src/adaptadores/api/cliente.ts`, `contratos/openapi.json`, `src/adaptadores/api/tipos.gen.ts`, `src/main.tsx`, `src/testes/montar.tsx`.

**Interfaces:**
- Consumes: Task 1.
- Produces: `PortaPlano { obter(): Promise<EtapaGuardada[]>; mudar(alvo, etapa, estado): Promise<EtapaGuardada> }`; `usePlano(): { estado: {carga:'carregando'} | {carga:'falha'} | {carga:'pronta'; etapas: EtapaGuardada[]}; mudar(alvo, etapa, estado): void; erroAoSalvar: boolean; recarregar(): void }`. `mudar` aplica na hora e, se o `PUT` falhar, volta só aquela etapa ao valor anterior e liga `erroAoSalvar`.
- Fixtures em `src/testes/plano.ts`: `PLANO_VAZIO`, `plano(...etapas)` e as rotas `'GET /v1/plano'` e `'PUT /v1/plano/valor/faixa'` para o `servidorFalso`.

- [ ] **Step 1:** `planoHttp.test.ts`: `obter` mapeia o JSON; `mudar` faz `PUT /v1/plano/valor/faixa` com `{"estado":"concluida"}`; erro 422 rejeita.
- [ ] **Step 2:** FAIL. **Step 3:** copiar o `openapi.json` do backend#46, `npm run tipos`, implementar e ligar o provider em `main.tsx` e `montar.tsx`. **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: porta e adaptador do plano`.

### Task 3: Roadmap e escolha de alvo no Início

**Files:** Create `src/ui/inicio/TopoDoAlvo.tsx`, `Roadmap.tsx`, `EscolhaDeAlvo.tsx`, `src/ui/telas/Inicio.alvo.test.tsx`. Modify `src/ui/telas/Inicio.tsx`, `src/ui/telas/Inicio.test.tsx`.

**Interfaces — Consumes:** Tasks 1 e 2, `useLeituraDoPerfil`, `usePortaPerfil().salvar`.

- [ ] **Step 1:** testes em `Inicio.alvo.test.tsx`:
  - sem alvo: h1 "Qual é o seu próximo alvo hoje?" e três botões; escolher "Receber um salário justo" faz `PUT /v1/perfil` com `alvo: 'valor'` e o resto do perfil igual, e mostra o h1 do alvo e o h2 "Da pesquisa à negociação";
  - falha nesse `PUT`: continua na escolha e anuncia "Não deu para salvar. Tente de novo.";
  - com `valor/faixa` concluída: a etapa 1 tem "Concluído", a atual é "Juntar seus argumentos" com o link "Juntar argumentos", contagem "1 de 3 etapas feitas";
  - "Concluí: Juntar seus argumentos" faz `PUT /v1/plano/valor/argumentos` `concluida` e a atual passa a "Treinar a negociação"; "Desfazer" faz `PUT` `em_andamento`;
  - clicar em "Ver minha faixa" com `faixa` não iniciada faz `PUT` `em_andamento`; com `faixa` em andamento não faz `PUT`;
  - `PUT` da etapa falhando: a etapa volta e o aviso aparece;
  - "Trocar alvo" volta à escolha; escolher `oportunidade` e depois `valor` de novo mantém o progresso guardado de `valor`;
  - três concluídas: "Roadmap concluído. Hora de um alvo novo?" e "Tudo feito";
  - falha no `GET /v1/plano`: `FalhaDeConexao`;
  - axe sem violações com alvo e sem alvo.
  - `Inicio.test.tsx`: ajustar o teste "tem só a saudação, o título e o botão para o Oráculo" para o caso sem alvo.
- [ ] **Step 2:** FAIL. **Step 3:** implementar (lista `<ol>`; selo e "Concluído" em texto; região `aria-live="polite"` para o aviso). **Step 4:** PASS, `npm run lint`, `npx tsc --noEmit`.
- [ ] **Step 5:** commit `feat: roadmap do alvo no Início`.

### Task 4: Seu lugar no mercado e Seu ponto de partida

**Files:** Create `src/ui/inicio/LugarNoMercado.tsx`, `PontoDePartida.tsx`, `src/ui/telas/Inicio.perfil.test.tsx`. Modify `src/ui/telas/Inicio.tsx`; extrair de `src/ui/telas/Mercado.tsx` o `useOcupacaoDoPerfil` para `src/aplicacao/mercado/useOcupacaoDoPerfil.ts` (reuso, sem mudar o comportamento da tela de Mercado).

- [ ] **Step 1:** testes, um por caso do quadro:
  - completo (alvo `valor`): "{Ocupação} na Bahia: a mediana é R$ 4.800." e "Metade ganha entre R$ 3.900 e R$ 6.200. Fonte: …"; os 4 campos e "Ajustar em Minha conta";
  - sem experiência: "Falta: experiência" e "Completar em Minha conta";
  - sem cargo: o convite "Diga seu cargo e estado…" com o link "Escolher cargo e estado"; "Falta: cargo, experiência";
  - sem dados da RAIS (busca sem ocupação, ou faixa com os recortes nulos): o bloco de mercado não aparece;
  - vazio: nenhum dos dois blocos, e o `CartaoDeRetomar` aparece quando o onboarding foi dispensado;
  - alvo `oportunidade`: o bloco rosa (o mesmo fundo do painel da Rede) mostra a dica do alvo, sem chamar `/v1/mercado`.
- [ ] **Step 2:** FAIL. **Step 3:** implementar. **Step 4:** PASS; a suíte da tela de Mercado continua verde.
- [ ] **Step 5:** commit `feat: blocos de mercado e ponto de partida no Início`.

### Task 5: Bloco da Rede Artemis e sobretítulos

**Files:** Create `src/aplicacao/rede/usePublicacaoDoTema.ts`, `src/ui/inicio/BlocoDaRede.tsx`, `src/ui/inicio/SobretituloDoBloco.tsx`, `src/ui/telas/Inicio.rede.test.tsx`. Modify `src/ui/telas/Inicio.tsx`, `LugarNoMercado.tsx` e `PontoDePartida.tsx` (usam o sobretítulo), `src/ui/componentes/MenuLateral.test.tsx`.

**Interfaces — Consumes:** Task 1 (`TEXTOS_DOS_ALVOS[alvo].rede`), `usePortaRede().listar`. **Produces:** `usePublicacaoDoTema(tema): { carga: 'carregando' } | { carga: 'publicacao'; publicacao: Publicacao } | { carga: 'convite' }`; a lista vazia e a falha dão `convite`; trocar o tema descarta a resposta do anterior.

- [ ] **Step 1:** testes em `Inicio.rede.test.tsx` (porta de rede falsa de `src/testes`):
  - cada alvo pede `listar({ tipo: 'tema', tema })` com o tema certo (valor → carreira, oportunidade → mentoria, proximo_passo → trocas);
  - com publicação: título do alvo (h2), inicial, apelido, área, tema, texto, "12 curtidas · 2 comentários" e "1 comentário" no singular; o link "Ler na Rede Artemis" (e "Ver as respostas na Rede" no `proximo_passo`) vai a `/rede`;
  - lista vazia: "Conecte-se com mulheres de STEM", a pergunta do alvo e o link "Fazer uma pergunta na Rede" a `/rede`; o texto não contém "vazia";
  - falha na listagem: o mesmo convite, e o resto do Início segue de pé;
  - trocar de alvo com a resposta do primeiro ainda pendente: vale a do novo alvo;
  - sobretítulos em caixa alta nos três blocos: "Salários & Mercado" (`valor`) ou "Oráculo de Carreira", "Rede Artemis", "Seu perfil";
  - `MenuLateral.test.tsx`: o link "Rede Artemis" aponta para `/rede` e não tem "em breve";
  - axe sem violações com publicação e com convite.
- [ ] **Step 2:** FAIL. **Step 3:** implementar; o bloco é só leitura (sem curtir nem comentar); o círculo da inicial é `aria-hidden`; os três blocos lado a lado em 1024 px ou mais e empilhados no celular. **Step 4:** PASS, `npm run lint`, `npx tsc --noEmit`.
- [ ] **Step 5:** commit `feat: bloco da Rede Artemis e sobretítulos no Início`.

### Task 6: Cartão do alvo no menu lateral e docs

**Files:** Create `src/ui/inicio/CartaoDoAlvo.tsx`. Modify `src/ui/componentes/Estrutura.tsx` (passa o cartão no `rodape` ou acima das abas do `MenuLateral`), `src/ui/componentes/MenuLateral.test.tsx`, `README.md`.

- [ ] **Step 1:** teste: com alvo `valor` e uma etapa concluída, o menu lateral (1440 px) mostra "Alvo ativo", "Receber um salário justo" e "1 de 3"; concluir uma etapa no Início muda para "2 de 3" sem recarregar; sem alvo, o cartão não aparece; no celular (375 px) não aparece.
- [ ] **Step 2:** FAIL. **Step 3:** implementar lendo o mesmo estado do `PlanoProvider` (o provider guarda as etapas; `usePlano` não refaz o `GET` a cada tela). README: a tela de Início, incluindo o bloco da Rede. **Step 4:** `npm test`, `npm run lint`, `npx tsc --noEmit` → limpos.
- [ ] **Step 5:** commit `feat: cartão do alvo no menu lateral`.
