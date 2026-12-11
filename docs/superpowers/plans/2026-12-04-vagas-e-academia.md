# Vagas e Academia: plano

**Spec:** `docs/superpowers/specs/2026-12-04-vagas-e-academia-design.md`. Três PRs, na ordem, cada um com a sua issue. Teste antes do código em cada tarefa.

## Entrega 1: componentes e abas (#46)

### Tarefa 1.1: `Pilula`
- [x] `src/ui/componentes/Pilula.test.tsx`: botão liga e desliga (`aria-pressed`), link com `aria-current="page"` só quando ligada, classes ligada e desligada. Visto falhar.
- [x] `src/ui/componentes/Pilula.tsx`; `FiltrosDaRede` passa a usá-la (os testes da Rede seguem passando sem mudança).

### Tarefa 1.2: `BotaoSalvar`
- [x] `src/ui/componentes/BotaoSalvar.test.tsx`: "Salvar"/"Salva", `aria-pressed`, `aria-label` com o nome do item, clique chama `aoClicar`. Visto falhar.
- [x] `src/ui/componentes/BotaoSalvar.tsx`; `Publicacao` passa a usá-lo.

### Tarefa 1.3: `FiltroSuspenso`
- [x] `src/ui/componentes/FiltroSuspenso.test.tsx`: abre e fecha (`aria-expanded`), "Rótulo (n)", escolha múltipla e única, "Limpar", Esc fecha e devolve o foco, clique fora fecha. Visto falhar.
- [x] `src/ui/componentes/FiltroSuspenso.tsx`.

### Tarefa 1.4: abas de Salários & Mercado
- [x] `src/ui/telas/Mercado.abas.test.tsx`: as duas abas em `/mercado` e em `/mercado/vagas`, a atual com `aria-current`, o menu continua marcando "Salários & Mercado". Visto falhar.
- [x] `CAMINHO_DAS_VAGAS` em `navegacao/abas.ts`, `src/ui/mercado/AbasDoMercado.tsx`, a aba em `Mercado.tsx` (só isso muda na tela) e a rota `/mercado/vagas` com o aviso provisório.

### Tarefa 1.5: catálogo e docs
- [x] `Pilula`, `BotaoSalvar` e `FiltroSuspenso` no catálogo; `docs/design-system.md`; README.
- [x] `npm run lint`, `npx tsc -b`, `npx vitest run`; Prettier com `--single-quote --print-width 120` nos arquivos tocados.

## Entrega 2: Vagas (#47)

- [x] Domínio `oportunidades.ts`: prazo (três casos e vencido), ordem (prazo e recentes), filtros da URL. Testes antes.
- [x] `PortaOportunidades`, provider, `oportunidadesHttp.ts` (formato de `redeHttp.ts`), fixtures fictícias em `src/testes/oportunidades.ts`.
- [x] `/mercado` lê `?cbo=&uf=` para preencher cargo e estado.
- [x] Tela `Vagas.tsx` (computador e celular), card, folha de filtros, estados, URL. Testes antes, em 375 px e larga.
- [x] Comentário no artemishub_backend#4 com o contrato proposto.

## Entrega 3: Academia (#48)

- [x] Domínio: `formato` no lugar de `online`, preço e formato na URL, `fechandoEmBreve` (até 14 dias). Adaptador com `gratuito` e `formato`.
- [x] Componentes: `BotaoFiltros` (extraído de Vagas), `FolhaDeFiltros` genérica, `BotaoDoSite`, seções e alinhamento no `FiltroSuspenso`, `sobreCor` na `EtiquetaDoPrazo`. Todos no catálogo.
- [x] Tela `Academia.tsx` (complemento ao handoff): carrossel "Inscrições fechando", pílulas de tipo, Filtros (suspenso no computador, folha no celular), cards, selo do evento, "Em breve: mentoria". Testes antes, em 375 px e larga.
- [x] Aba "Academia Artemis" sem "em breve" no menu e na barra de baixo.
- [x] Comentário no artemishub_backend#4 com `formato` e `gratuito`.

## Em todas

- [ ] Docs: README e AGENTS.md do front quando algo mudar; PR no artemishub_docs (`arquitetura/frontend.md`, `produto/requisitos.md`), citado nos dois sentidos.
- [ ] PR como draft para `staging`, com `Closes #<nº>` e prints de 1440 e 375 px.
