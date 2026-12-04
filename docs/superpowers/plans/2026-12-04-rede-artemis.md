# Rede Artemis (frontend) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A tela `/rede` do quadro 15: feed com filtros e Salvas, nova publicação com tema e imagem opcional, curtir, comentar, salvar e excluir.

**Architecture:** Regras puras em `dominio/rede.ts`; `PortaRede` + `RedeProvider` + `useFeed` e `useComentarios` em `aplicacao/rede/`; `adaptadores/redeHttp.ts` sobre o cliente gerado do `openapi.json` do backend#47; componentes em `ui/rede/`, compostos por `ui/telas/Rede.tsx`.

**Tech Stack:** React 19, TypeScript, Tailwind 4, React Router, Vitest, Testing Library, axe.

**Spec:** `docs/superpowers/specs/2026-12-04-rede-artemis-design.md`. Backend: artemishub_backend#47 (`docs/superpowers/plans/2026-12-04-rede-artemis.md` lá).

## Global Constraints

- Textos exatos da seção "Tela" da spec.
- Filtros: Para você, Carreira, Trocas, Mentoria, Salvas; na URL como `?tema=` e `?salvas=1`.
- Publicação até 1000 caracteres, comentário até 500, descrição da imagem opcional até 300; imagem PNG, JPEG ou WebP até 5 MB, conferida antes de enviar (tipo e tamanho), e o backend confere de novo.
- Sem descrição, o texto alternativo é "Imagem enviada por {apelido}".
- O texto da usuária é sempre texto: nunca `dangerouslySetInnerHTML`; quebras de linha com `white-space: pre-line`.
- Curtir e salvar otimistas, com reversão e o aviso "Não deu para salvar. Tente de novo." em `aria-live`; publicar, comentar e excluir esperam a resposta.
- Cores só dos tokens de `estilo.css`; Prettier com aspas simples e largura 120; lint e `tsc` limpos.
- O `openapi.json` vem do backend#47; até ele estar na `staging`, da branch `feat/47-rede-artemis`.

## Review Focus

1. Curtir rápido duas vezes a mesma publicação com a primeira chamada lenta: o total final bate com o estado do botão.
2. Trocar de filtro enquanto a página anterior ainda carrega: a resposta velha não sobrescreve a nova.
3. Escolher um arquivo de 6 MB ou um PDF com extensão `.png`: a tela avisa antes de enviar; se o backend recusar, o formulário continua preenchido com o motivo.
4. Excluir a publicação com os comentários abertos e um rascunho de comentário: some sem erro.
5. 320 px com a fonte em 200%: filtros quebram linha, sem rolagem lateral.

---

### Task 1: Domínio

**Files:** Create `src/dominio/rede.ts`, `src/dominio/rede.test.ts`.

**Interfaces — Produces:** `type Tema = 'carreira' | 'trocas' | 'mentoria'`; `TEMAS: readonly {codigo: Tema; rotulo: string}[]`; `type Filtro = {tipo: 'todos'} | {tipo: 'tema'; tema: Tema} | {tipo: 'salvas'}`; `filtroDaUrl(params: URLSearchParams): Filtro`; `urlDoFiltro(f: Filtro): string`; `quando(criada: Date, agora: Date): string` ("agora", "há N minutos", "há 1 hora", "há N horas", "ontem", "há N dias", e "12 de nov." a partir de 7 dias); `problemaDaImagem(arquivo: {type: string; size: number}): 'formato' | 'tamanho' | null`; `oQueFalta(texto: string, tema: Tema | null): string | null` (as três frases do quadro); `textoAlternativo(descricao: string | null, apelido: string): string`; tipos `Publicacao` e `Comentario` como no contrato.

- [ ] **Step 1:** testes de cada função, com as fronteiras: 59 minutos, 60 minutos, 23 horas, ontem à meia-noite, 7 dias; `?tema=xyz` vira `todos`; `image/gif` → `formato`; 5 MB + 1 byte → `tamanho`.
- [ ] **Step 2:** `npx vitest run src/dominio/rede.test.ts` → FAIL. **Step 3:** implementar. **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: regras da Rede Artemis`.

### Task 2: Porta, adaptador e hooks

**Files:** Create `src/aplicacao/rede/PortaRede.ts`, `RedeProvider.tsx`, `useFeed.ts`, `useComentarios.ts`, `src/adaptadores/redeHttp.ts`, `src/adaptadores/redeHttp.test.ts`, `src/testes/rede.ts`. Modify `src/adaptadores/api/cliente.ts`, `contratos/openapi.json`, `src/adaptadores/api/tipos.gen.ts` (`npm run tipos`), `src/main.tsx`, `src/testes/montar.tsx`.

**Interfaces:**
- Consumes: Task 1.
- Produces: `PortaRede { listar(filtro, cursor?); publicar({texto, tema, imagem?, descricao?}); excluir(id); curtir(id, ligar); salvar(id, ligar); comentarios(id); comentar(id, texto); excluirComentario(id) }`. `useFeed(filtro)` → `{estado, carregarMais, publicar, excluir, curtir, salvar, erroAoSalvar}`; `useComentarios(id)` → `{estado, comentar, excluir}`. Respostas de um filtro antigo são descartadas (contador de versão, como em `useLeituraDoPerfil`).
- Fixtures em `src/testes/rede.ts`: as três publicações do quadro (Ana com imagem, Bia, Juliana `minha`) e as rotas do `servidorFalso`.

- [ ] **Step 1:** `redeHttp.test.ts`: `publicar` com imagem manda `FormData` com os quatro campos; sem imagem, não manda `imagem`; `listar` com `salvas` manda `?salvas=true`; erro 422 `imagem: tamanho` vira `ImagemRecusada('tamanho')`.
- [ ] **Step 2:** FAIL. **Step 3:** implementar. **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: porta e adaptador da Rede`.

### Task 3: Feed, filtros e publicação

**Files:** Create `src/ui/rede/FiltrosDaRede.tsx`, `Publicacao.tsx`, `LateralDaRede.tsx`, `src/ui/telas/Rede.tsx`, `src/ui/telas/Rede.feed.test.tsx`. Modify `src/ui/navegacao/abas.ts` (`CAMINHO_DA_REDE = '/rede'`, sem `emBreve`), `src/App.tsx`, e os testes de navegação que contam as abas "em breve" (`Inicio.test.tsx`, `MenuLateral.test.tsx`, `NavegacaoInferior.test.tsx`, `App.test.tsx`).

- [ ] **Step 1:** testes:
  - abre em `/rede` com o h1 "Juntas, a gente vai mais longe" e as três publicações; a de Ana mostra "Dados e IA", a imagem com a descrição como texto alternativo, e nada de e-mail;
  - filtro Trocas muda a URL para `?tema=trocas` e pede `?tema=trocas`; abrir direto `/rede?salvas=1` marca Salvas;
  - Salvas vazio mostra "Você ainda não salvou nenhuma publicação."; Mentoria vazio mostra "Ainda não há publicações em Mentoria." com "Criar publicação";
  - curtir muda o total e `aria-pressed` na hora; com o `PUT` falhando, volta e anuncia o aviso;
  - salvar vira "Salva"; tirar das salvas no filtro Salvas tira a publicação da lista;
  - "Excluir" só na de Juliana; confirmar faz `DELETE` e a publicação some; "Manter" fecha a confirmação;
  - "Carregar mais" pede o cursor e acrescenta no fim;
  - texto `<img src=x onerror=alert(1)>` aparece como texto;
  - com 1440 e 375 px, a Rede deixa de ser "em breve" e sobra só a Academia;
  - axe sem violações.
- [ ] **Step 2:** FAIL. **Step 3:** implementar. **Step 4:** PASS, `npm run lint`, `npx tsc --noEmit`.
- [ ] **Step 5:** commit `feat: feed e filtros da Rede Artemis`.

### Task 4: Nova publicação

**Files:** Create `src/ui/rede/NovaPublicacao.tsx`, `src/ui/telas/Rede.criar.test.tsx`. Modify `src/ui/telas/Rede.tsx`.

- [ ] **Step 1:** testes:
  - "Criar publicação" abre o formulário com o foco no texto; "Cancelar" fecha e devolve o foco ao botão;
  - "Publicar" sem texto e sem tema anuncia "Escreva o texto e escolha um tema." e não chama a API; só sem tema, "Escolha um tema.";
  - contador "N de 1000 caracteres"; o campo não passa de 1000;
  - o aviso cita o apelido e a área do perfil; sem área, só o apelido;
  - anexar um PNG mostra a prévia, o nome, "Remover imagem" e a descrição (opcional); anexar um GIF ou 6 MB mostra "Use PNG, JPG ou WebP." ou "A imagem passa de 5 MB." sem anexar;
  - publicar com imagem e sem descrição manda o `multipart` sem `descricao_da_imagem`; a publicação aparece no topo e o filtro vai para o tema escolhido;
  - backend recusando (`imagem: formato`): o formulário continua preenchido, com o motivo;
  - axe sem violações com o formulário aberto e com a imagem anexada.
- [ ] **Step 2:** FAIL. **Step 3:** implementar (a prévia usa `URL.createObjectURL` e revoga ao remover ou desmontar). **Step 4:** PASS.
- [ ] **Step 5:** commit `feat: nova publicação na Rede, com imagem opcional`.

### Task 5: Comentários e docs

**Files:** Create `src/ui/rede/Comentarios.tsx`, `src/ui/telas/Rede.comentarios.test.tsx`. Modify `src/ui/rede/Publicacao.tsx`, `README.md`.

- [ ] **Step 1:** testes:
  - o botão de comentários tem `aria-expanded` e o nome "N comentários na publicação de Ana"; abrir pede os comentários e mostra a lista em ordem;
  - comentar manda o texto, acrescenta no fim e limpa o campo; vazio não envia; o campo não passa de 500;
  - "Excluir meu comentário" só nos dela; excluir tira da lista e o total baixa;
  - publicação excluída por outra (404 ao comentar): "Essa publicação foi excluída." e ela some do feed.
- [ ] **Step 2:** FAIL. **Step 3:** implementar; README: a tela da Rede. **Step 4:** `npm test`, `npm run lint`, `npx tsc --noEmit` → limpos.
- [ ] **Step 5:** commit `feat: comentários na Rede Artemis`.

## Depois dos dois PRs

PR no `artemishub_docs` (issue própria), citado nos dois: em `requisitos.md`, o RF da Rede e o RF "em breve" de moderação, denúncia e bloqueio; em `riscos.md`, o risco de dado pessoal em conteúdo publicado sem moderação; `arquitetura/frontend.md` e `arquitetura/backend.md` com a tela e as rotas.
